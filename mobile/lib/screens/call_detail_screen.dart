import 'dart:io';
import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/material.dart';
import 'package:path_provider/path_provider.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:record/record.dart';
import '../models/models.dart';
import '../services/api_client.dart';
import '../services/sip_service.dart';
import '../theme.dart';
import 'call_contact_tab.dart';
import 'call_screens.dart';

class CallDetailScreen extends StatefulWidget {
  final ApiClient api;
  final SipService sip;
  final CallRecord call;
  final int initialTab; // 0: Contact, 1: Details, 2: Notes, 3: Transcript

  const CallDetailScreen({
    super.key,
    required this.api,
    required this.sip,
    required this.call,
    this.initialTab = 2,
  });

  @override
  State<CallDetailScreen> createState() => _CallDetailScreenState();
}

class _CallDetailScreenState extends State<CallDetailScreen> with SingleTickerProviderStateMixin {
  late TabController _tabs;
  final _noteCtrl = TextEditingController();
  final _recorder = AudioRecorder();
  final _player = AudioPlayer();
  late bool _important;
  String _transcript = '';
  bool _loading = true;
  bool _recording = false;
  bool _playing = false;
  String _saveState = '';
  String? _followUpDate;

  @override
  void initState() {
    super.initState();
    _tabs = TabController(length: 4, vsync: this, initialIndex: widget.initialTab);
    _important = widget.call.isImportant;
    _player.onPlayerComplete.listen((_) {
      if (mounted) setState(() => _playing = false);
    });
    _load();
  }

  String _htmlToPlain(String raw) {
    return raw
        .replaceAll(RegExp(r'<br\s*/?>', caseSensitive: false), '\n')
        .replaceAll(RegExp(r'</p>', caseSensitive: false), '\n')
        .replaceAll(RegExp(r'<[^>]*>'), '')
        .replaceAll('&nbsp;', ' ')
        .replaceAll('&amp;', '&')
        .replaceAll('&lt;', '<')
        .replaceAll('&gt;', '>')
        .replaceAll('&quot;', '"')
        .replaceAll('&#39;', "'")
        .replaceAll(RegExp(r'\n{3,}'), '\n\n')
        .trim();
  }

  Future<void> _load() async {
    try {
      final notes = await widget.api.fetchCallNotes(widget.call.callId);
      final tx = await widget.api.fetchTranscript(widget.call.callId);
      if (!mounted) return;
      final rawNotes = (notes['notes_text'] ?? notes['notes_html'] ?? notes['notes'] ?? '').toString();
      setState(() {
        _noteCtrl.text = _htmlToPlain(rawNotes);
        _transcript = (tx['text'] ?? tx['transcript'] ?? 'No transcript available.').toString();
        _loading = false;
      });
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _toggleVoiceNote() async {
    if (_recording) {
      final path = await _recorder.stop();
      setState(() {
        _recording = false;
        _saveState = 'Transcribing…';
      });
      if (path != null) {
        try {
          final bytes = await File(path).readAsBytes();
          final text = await widget.api.uploadVoiceNote(widget.call.callId, bytes);
          if (mounted && text.isNotEmpty) {
            final prefix = _noteCtrl.text.trim().isEmpty ? '' : '${_noteCtrl.text.trim()}\n';
            _noteCtrl.text = '$prefix$text';
            setState(() => _saveState = 'Transcribed ✓');
          }
        } catch (_) {
          if (mounted) setState(() => _saveState = 'Transcription failed');
        }
      }
      return;
    }

    final mic = await Permission.microphone.request();
    if (!mic.isGranted) return;
    final dir = await getTemporaryDirectory();
    final file = '${dir.path}/voice_note_${DateTime.now().millisecondsSinceEpoch}.m4a';
    await _recorder.start(const RecordConfig(), path: file);
    setState(() {
      _recording = true;
      _saveState = 'Recording… tap again to stop';
    });
  }

  Future<void> _togglePlayback() async {
    if (_playing) {
      await _player.pause();
      setState(() => _playing = false);
      return;
    }
    try {
      await _player.play(UrlSource(widget.api.recordingUrl(widget.call.callId)));
      setState(() => _playing = true);
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Could not play recording')));
      }
    }
  }

  Future<void> _saveNote() async {
    setState(() => _saveState = 'Saving…');
    try {
      await widget.api.addCallNote(widget.call.callId, _noteCtrl.text, followUpDate: _followUpDate);
      if (mounted) setState(() => _saveState = 'Saved to Odoo ✓');
    } catch (_) {
      if (mounted) setState(() => _saveState = 'Save failed');
    }
  }

  void _pickFollowUpDays(int days) {
    final dt = DateTime.now().add(Duration(days: days));
    final iso = '${dt.year}-${dt.month.toString().padLeft(2, '0')}-${dt.day.toString().padLeft(2, '0')}';
    setState(() => _followUpDate = _followUpDate == iso ? null : iso);
  }

  @override
  void dispose() {
    _tabs.dispose();
    _noteCtrl.dispose();
    _recorder.dispose();
    _player.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: AppColors.bg,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(widget.call.displayName, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            Text(widget.call.number, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
          ],
        ),
        actions: [
          if (widget.call.number.isNotEmpty)
            IconButton(
              icon: const Icon(Icons.call, color: AppColors.green),
              onPressed: () {
                widget.sip.call(widget.call.number);
                Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => ActiveCallScreen(
                      api: widget.api,
                      sip: widget.sip,
                      remoteName: widget.call.displayName,
                      remoteNumber: widget.call.number,
                    ),
                  ),
                );
              },
            ),
        ],
        bottom: TabBar(
          controller: _tabs,
          isScrollable: true,
          tabAlignment: TabAlignment.start,
          labelPadding: const EdgeInsets.symmetric(horizontal: 12),
          indicatorColor: AppColors.primary,
          labelColor: AppColors.primary,
          unselectedLabelColor: AppColors.muted,
          tabs: const [
            Tab(text: 'Contact'),
            Tab(text: 'Details'),
            Tab(text: 'Notes'),
            Tab(text: 'Transcript'),
          ],
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : TabBarView(
              controller: _tabs,
              children: [
                CallContactTab(api: widget.api, sip: widget.sip, call: widget.call),
                ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Card(
                      child: Column(
                        children: [
                          ListTile(title: const Text('Number'), trailing: Text(widget.call.number)),
                          const Divider(height: 1),
                          ListTile(title: const Text('Direction'), trailing: Text(widget.call.direction.toUpperCase())),
                          const Divider(height: 1),
                          SwitchListTile(
                            title: const Text('⭐ Important (Keep forever)'),
                            value: _important,
                            onChanged: (v) async {
                              setState(() => _important = v);
                              await widget.api.setCallImportant(widget.call.callId, v);
                            },
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () async {
                              await widget.api.blockNumber(widget.call.number);
                              if (context.mounted) {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(content: Text('Blocked ${widget.call.number}')),
                                );
                              }
                            },
                            icon: const Icon(Icons.block, color: AppColors.red),
                            label: const Text('Block Number', style: TextStyle(color: AppColors.red)),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
                ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: FilledButton.icon(
                            onPressed: _toggleVoiceNote,
                            icon: Icon(_recording ? Icons.stop : Icons.mic),
                            label: Text(_recording ? 'Stop Recording' : 'Speak Note'),
                            style: FilledButton.styleFrom(
                              backgroundColor: _recording ? AppColors.red : AppColors.primary,
                              foregroundColor: _recording ? Colors.white : Colors.black,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        OutlinedButton.icon(
                          onPressed: _saveNote,
                          icon: const Icon(Icons.save_outlined),
                          label: const Text('Save'),
                        ),
                      ],
                    ),
                    if (_saveState.isNotEmpty) ...[
                      const SizedBox(height: 6),
                      Text(_saveState, style: const TextStyle(color: AppColors.green, fontSize: 13)),
                    ],
                    const SizedBox(height: 12),
                    TextField(
                      controller: _noteCtrl,
                      maxLines: 8,
                      decoration: InputDecoration(
                        hintText: 'Type or dictate call notes…',
                        filled: true,
                        fillColor: AppColors.card,
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
                      ),
                    ),
                    const SizedBox(height: 14),
                    const Text('📅 Quick Follow-up (Odoo To-Do)', style: TextStyle(color: AppColors.muted, fontSize: 13, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      children: [
                        for (final (label, days) in [('Tomorrow', 1), ('3 days', 3), ('1 week', 7), ('2 weeks', 14)])
                          ChoiceChip(
                            label: Text(label),
                            selected: _followUpDate != null &&
                                _followUpDate ==
                                    DateTime.now()
                                        .add(Duration(days: days))
                                        .toIso8601String()
                                        .substring(0, 10),
                            onSelected: (_) => _pickFollowUpDays(days),
                          ),
                      ],
                    ),
                  ],
                ),
                ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    if (widget.call.hasRecording) ...[
                      Card(
                        child: ListTile(
                          leading: IconButton(
                            icon: Icon(_playing ? Icons.pause_circle_filled : Icons.play_circle_fill, color: AppColors.green, size: 36),
                            onPressed: _togglePlayback,
                          ),
                          title: const Text('Call Recording'),
                          subtitle: Text(_playing ? 'Playing…' : 'Tap to play'),
                        ),
                      ),
                      const SizedBox(height: 12),
                    ],
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(14),
                        child: Text(_transcript, style: const TextStyle(fontSize: 14, height: 1.5)),
                      ),
                    ),
                  ],
                ),
              ],
            ),
    );
  }
}
