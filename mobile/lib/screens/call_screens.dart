import 'dart:async';
import 'package:flutter/material.dart';
import 'package:sip_ua/sip_ua.dart';
import '../models/models.dart';
import '../services/api_client.dart';
import '../services/sip_service.dart';
import '../theme.dart';

class IncomingCallScreen extends StatefulWidget {
  final ApiClient api;
  final SipService sip;
  final String callerName;
  final String callerNumber;
  final String lastCallNote;
  final String lastQuote;

  const IncomingCallScreen({
    super.key,
    required this.api,
    required this.sip,
    required this.callerName,
    required this.callerNumber,
    this.lastCallNote = 'Loading recent call context…',
    this.lastQuote = 'Checking Odoo quotes…',
  });

  @override
  State<IncomingCallScreen> createState() => _IncomingCallScreenState();
}

class _IncomingCallScreenState extends State<IncomingCallScreen> {
  bool _showExts = false;
  List<PresenceExt> _exts = [];

  Future<void> _toggleExts() async {
    setState(() => _showExts = !_showExts);
    if (_showExts && _exts.isEmpty) {
      try {
        final list = await widget.api.fetchPresence();
        if (mounted) setState(() => _exts = list);
      } catch (_) {}
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            children: [
              const SizedBox(height: 16),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
                decoration: BoxDecoration(
                  color: AppColors.green.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  'INCOMING CALL • EXT ${widget.api.ext}',
                  style: const TextStyle(color: AppColors.green, fontSize: 13, fontWeight: FontWeight.bold),
                ),
              ),
              const SizedBox(height: 16),
              Text(
                widget.callerName,
                style: const TextStyle(fontSize: 26, fontWeight: FontWeight.bold),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 4),
              Text(widget.callerNumber, style: const TextStyle(color: AppColors.muted, fontSize: 14)),
              const Spacer(),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Text('LAST CALL', style: TextStyle(color: AppColors.amber, fontSize: 12, fontWeight: FontWeight.bold)),
                      const SizedBox(height: 4),
                      Text(widget.lastCallNote, style: const TextStyle(fontSize: 13)),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 10),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Text('LAST QUOTE', style: TextStyle(color: AppColors.primary, fontSize: 12, fontWeight: FontWeight.bold)),
                      const SizedBox(height: 4),
                      Text(widget.lastQuote, style: const TextStyle(fontSize: 13)),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 12),
              OutlinedButton.icon(
                onPressed: _toggleExts,
                icon: const Icon(Icons.phone_forwarded),
                label: const Text('Transfer to Extension'),
                style: OutlinedButton.styleFrom(
                  minimumSize: const Size.fromHeight(46),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
              ),
              if (_showExts && _exts.isNotEmpty) ...[
                const SizedBox(height: 10),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: _exts.map((e) {
                    final dotColor = e.state == 'free'
                        ? AppColors.green
                        : (e.state == 'busy' || e.state == 'ringing' ? AppColors.amber : AppColors.muted);
                    return ActionChip(
                      avatar: Icon(Icons.circle, size: 10, color: dotColor),
                      label: Text('${e.ext} ${e.name}'),
                      onPressed: () {
                        widget.sip.blindTransfer(e.ext);
                        Navigator.of(context).pop();
                      },
                    );
                  }).toList(),
                ),
              ],
              const Spacer(),
              Row(
                children: [
                  Expanded(
                    child: FilledButton(
                      onPressed: () {
                        widget.sip.hangup();
                        Navigator.of(context).pop();
                      },
                      style: FilledButton.styleFrom(
                        backgroundColor: AppColors.red,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 20),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
                      ),
                      child: const Column(
                        children: [
                          Icon(Icons.voicemail),
                          SizedBox(height: 4),
                          Text('To Voicemail', style: TextStyle(fontWeight: FontWeight.bold)),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: FilledButton(
                      onPressed: () {
                        widget.sip.answer();
                        Navigator.of(context).pushReplacement(
                          MaterialPageRoute(
                            builder: (_) => ActiveCallScreen(
                              api: widget.api,
                              sip: widget.sip,
                              remoteName: widget.callerName,
                              remoteNumber: widget.callerNumber,
                            ),
                          ),
                        );
                      },
                      style: FilledButton.styleFrom(
                        backgroundColor: AppColors.green,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 20),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
                      ),
                      child: const Column(
                        children: [
                          Icon(Icons.call),
                          SizedBox(height: 4),
                          Text('Answer', style: TextStyle(fontWeight: FontWeight.bold)),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class ActiveCallScreen extends StatefulWidget {
  final ApiClient api;
  final SipService sip;
  final String remoteName;
  final String remoteNumber;

  const ActiveCallScreen({
    super.key,
    required this.api,
    required this.sip,
    required this.remoteName,
    required this.remoteNumber,
  });

  @override
  State<ActiveCallScreen> createState() => _ActiveCallScreenState();
}

class _ActiveCallScreenState extends State<ActiveCallScreen> {
  int _seconds = 0;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() => _seconds++);
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  String get _elapsed {
    final m = (_seconds ~/ 60).toString().padLeft(2, '0');
    final s = (_seconds % 60).toString().padLeft(2, '0');
    return '$m:$s';
  }

  void _openContextSheet() {
    showModalBottomSheet(
      context: context,
      backgroundColor: AppColors.card,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (_) => Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text('Call Context & Actions', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(child: OutlinedButton.icon(onPressed: () {}, icon: const Icon(Icons.group_add), label: const Text('Conference'))),
                const SizedBox(width: 8),
                Expanded(child: OutlinedButton.icon(onPressed: () {}, icon: const Icon(Icons.local_parking), label: const Text('Park'))),
                const SizedBox(width: 8),
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => widget.api.mobileCall(widget.remoteNumber),
                    icon: const Icon(Icons.smartphone),
                    label: const Text('Mobile'),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            const Text('Sales / Quotations, History, and Notes appear here during live calls.', style: TextStyle(color: AppColors.muted, fontSize: 13)),
            const SizedBox(height: 16),
          ],
        ),
      ),
    );
  }

  void _openDtmfSheet() {
    showModalBottomSheet(
      context: context,
      backgroundColor: AppColors.card,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (_) => Padding(
        padding: const EdgeInsets.all(20),
        child: GridView.count(
          shrinkWrap: true,
          crossAxisCount: 3,
          mainAxisSpacing: 8,
          crossAxisSpacing: 8,
          childAspectRatio: 2,
          children: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']
              .map((d) => OutlinedButton(
                    onPressed: () => widget.sip.sendDtmf(d),
                    child: Text(d, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                  ))
              .toList(),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    Widget gridBtn(IconData icon, String label, bool active, VoidCallback onTap) {
      return InkWell(
        borderRadius: BorderRadius.circular(18),
        onTap: onTap,
        child: Container(
          decoration: BoxDecoration(
            color: active ? AppColors.primary : AppColors.card,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: active ? AppColors.primary : AppColors.border),
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, size: 26, color: active ? Colors.black : AppColors.text),
              const SizedBox(height: 6),
              Text(label, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: active ? Colors.black : AppColors.text)),
            ],
          ),
        ),
      );
    }

    return ListenableBuilder(
      listenable: widget.sip,
      builder: (context, _) {
        final muted = widget.sip.isMuted;
        final hold = widget.sip.isOnHold;
        final speaker = widget.sip.isSpeakerOn;

        return Scaffold(
          body: SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                children: [
                  const SizedBox(height: 12),
                  Text(
                    widget.sip.lastError.isNotEmpty
                        ? widget.sip.lastError
                        : (hold
                            ? 'ON HOLD • $_elapsed'
                            : (widget.sip.callState == CallStateEnum.CONFIRMED || widget.sip.callState == CallStateEnum.STREAM
                                ? 'CONNECTED • $_elapsed'
                                : (widget.sip.callState == CallStateEnum.PROGRESS ? 'RINGING…' : 'DIALING…'))),
                    style: TextStyle(
                      color: widget.sip.lastError.isNotEmpty
                          ? AppColors.red
                          : (hold ? AppColors.amber : AppColors.green),
                      fontSize: 13,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 10),
                  Text(widget.remoteName, style: const TextStyle(fontSize: 26, fontWeight: FontWeight.bold), textAlign: TextAlign.center),
                  const SizedBox(height: 4),
                  Text(widget.remoteNumber, style: const TextStyle(color: AppColors.muted, fontSize: 14)),
                  const SizedBox(height: 20),
                  ActionChip(
                    avatar: const Icon(Icons.mic, color: AppColors.primary, size: 18),
                    label: const Text('Speak / Add Call Note'),
                    onPressed: _openContextSheet,
                  ),
                  const Spacer(),
                  GridView.count(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    crossAxisCount: 3,
                    mainAxisSpacing: 12,
                    crossAxisSpacing: 12,
                    childAspectRatio: 1.15,
                    children: [
                      gridBtn(muted ? Icons.mic_off : Icons.mic, muted ? 'Muted' : 'Mute', muted, widget.sip.toggleMute),
                      gridBtn(Icons.dialpad, 'Keypad', false, _openDtmfSheet),
                      gridBtn(Icons.volume_up, speaker ? 'Speaker On' : 'Speaker', speaker, widget.sip.toggleSpeaker),
                      gridBtn(hold ? Icons.play_arrow : Icons.pause, hold ? 'Resume' : 'Hold', hold, widget.sip.toggleHold),
                      gridBtn(Icons.phone_forwarded, 'Transfer', false, _openContextSheet),
                      gridBtn(Icons.more_horiz, 'More', false, _openContextSheet),
                    ],
                  ),
                  const Spacer(),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      FloatingActionButton.large(
                        heroTag: 'hangup',
                        backgroundColor: AppColors.red,
                        foregroundColor: Colors.white,
                        onPressed: () {
                          widget.sip.hangup();
                          Navigator.of(context).pop();
                        },
                        child: const Icon(Icons.call_end, size: 32),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  OutlinedButton.icon(
                    onPressed: _openContextSheet,
                    icon: const Icon(Icons.keyboard_arrow_up),
                    label: const Text('Sales, History & Notes'),
                    style: OutlinedButton.styleFrom(
                      minimumSize: const Size.fromHeight(44),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}
