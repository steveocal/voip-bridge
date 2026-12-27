import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_client.dart';
import '../services/sip_service.dart';
import '../theme.dart';
import 'call_detail_screen.dart';
import 'call_screens.dart';

class HistoryScreen extends StatefulWidget {
  final ApiClient api;
  final SipService sip;
  final void Function(int openMissedCount)? onMissedCount;

  const HistoryScreen({super.key, required this.api, required this.sip, this.onMissedCount});

  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  List<CallRecord> _calls = [];
  bool _loading = true;
  bool _missedOnly = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final list = await widget.api.fetchCallHistory();
      if (!mounted) return;
      setState(() {
        _calls = list;
        _loading = false;
      });
      final openMissed = list.where((c) => c.isMissed && !c.missedDone && !c.isSpam && (c.missedOwner == null || c.missedOwner!.isEmpty)).length;
      widget.onMissedCount?.call(openMissed);
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = e.toString().replaceFirst('Exception: ', '');
          _loading = false;
        });
      }
    }
  }

  Future<void> _archive(CallRecord c) async {
    setState(() => _calls.removeWhere((x) => x.callId == c.callId));
    try {
      await widget.api.hideCall(c.callId);
    } catch (_) {
      _load();
    }
  }

  Future<void> _handleMissedTap(CallRecord c) async {
    final action = c.missedOwner?.isNotEmpty == true ? 'done' : 'claim';
    try {
      await widget.api.missedAction(c.legIds, action);
      await _load();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Could not update missed call: ${e.toString().replaceFirst("Exception: ", "")}')),
        );
      }
    }
  }

  String _formatTime(String raw) {
    final ms = int.tryParse(raw);
    final dt = ms != null
        ? DateTime.fromMillisecondsSinceEpoch(ms).toLocal()
        : DateTime.tryParse(raw)?.toLocal();
    if (dt == null) return raw;
    final h = dt.hour.toString().padLeft(2, '0');
    final m = dt.minute.toString().padLeft(2, '0');
    return '$h:$m';
  }

  String _formatDur(int sec) {
    if (sec <= 0) return '';
    final m = sec ~/ 60;
    final s = sec % 60;
    return m > 0 ? '${m}m ${s}s' : '${s}s';
  }

  @override
  Widget build(BuildContext context) {
    final openMissed = _calls.where((c) => c.isMissed && !c.missedDone && !c.isSpam).length;
    final visible = _missedOnly
        ? _calls.where((c) => c.isMissed && !c.missedDone && !c.isSpam).toList()
        : _calls;

    return Column(
      children: [
        if (openMissed > 0 || _missedOnly)
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 6),
            child: Row(
              children: [
                FilterChip(
                  selected: _missedOnly,
                  label: Text(_missedOnly ? 'Showing missed ($openMissed)' : '$openMissed missed to return'),
                  selectedColor: AppColors.primary.withValues(alpha: 0.25),
                  backgroundColor: AppColors.red.withValues(alpha: 0.12),
                  side: BorderSide(color: (_missedOnly ? AppColors.primary : AppColors.red).withValues(alpha: 0.4)),
                  labelStyle: TextStyle(
                    color: _missedOnly ? AppColors.primary : AppColors.red,
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                  ),
                  onSelected: (v) => setState(() => _missedOnly = v),
                ),
                const Spacer(),
                IconButton(
                  icon: const Icon(Icons.refresh, size: 20, color: AppColors.muted),
                  onPressed: _load,
                ),
              ],
            ),
          ),
        if (openMissed > 0 || _missedOnly)
          const Divider(height: 1, thickness: 1, color: Color(0xFF555555)),
        Expanded(
          child: _loading
              ? const Center(child: CircularProgressIndicator())
              : _error != null
                  ? Center(child: Text(_error!, style: const TextStyle(color: AppColors.red)))
                  : visible.isEmpty
                      ? const Center(child: Text('No calls found', style: TextStyle(color: AppColors.muted)))
                      : RefreshIndicator(
                          onRefresh: _load,
                          child: ListView.separated(
                            padding: const EdgeInsets.only(bottom: 90),
                            itemCount: visible.length,
                            separatorBuilder: (_, _) => const Divider(height: 1, thickness: 1, color: Color(0xFF555555)),
                            itemBuilder: (_, i) {
                              final c = visible[i];
                              final dirIcon = c.isMissed
                                  ? Icons.call_missed
                                  : (c.direction == 'out' ? Icons.call_made : Icons.call_received);
                              final dirColor = c.isMissed
                                  ? AppColors.red
                                  : (c.direction == 'out' ? AppColors.primary : AppColors.green);

                              final subParts = <String>[
                                _formatTime(c.startedAt),
                                if (_formatDur(c.durationSec).isNotEmpty) _formatDur(c.durationSec),
                                if (c.isVoicemail) '📼 VM',
                                if (c.isSim) '📱 SIM',
                                if (c.hasNotes) '📝',
                                if (c.isImportant) '⭐',
                              ];

                              return Dismissible(
                                key: ValueKey(c.callId),
                                onDismissed: (_) => _archive(c),
                                background: Container(
                                  alignment: Alignment.centerLeft,
                                  padding: const EdgeInsets.only(left: 20),
                                  color: AppColors.card,
                                  child: const Icon(Icons.archive_outlined, color: AppColors.muted),
                                ),
                                secondaryBackground: Container(
                                  alignment: Alignment.centerRight,
                                  padding: const EdgeInsets.only(right: 20),
                                  color: AppColors.card,
                                  child: const Icon(Icons.archive_outlined, color: AppColors.muted),
                                ),
                                child: InkWell(
                                  onTap: () {
                                    Navigator.of(context).push(
                                      MaterialPageRoute(builder: (_) => CallDetailScreen(api: widget.api, sip: widget.sip, call: c)),
                                    );
                                  },
                                  child: Padding(
                                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 11),
                                    child: Row(
                                      children: [
                                        Icon(dirIcon, size: 18, color: dirColor),
                                        const SizedBox(width: 12),
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment: CrossAxisAlignment.start,
                                            children: [
                                              Text(
                                                c.displayName,
                                                maxLines: 1,
                                                overflow: TextOverflow.ellipsis,
                                                style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600),
                                              ),
                                              const SizedBox(height: 2),
                                              Text(
                                                subParts.join(' • '),
                                                maxLines: 1,
                                                overflow: TextOverflow.ellipsis,
                                                style: const TextStyle(fontSize: 13, color: AppColors.muted),
                                              ),
                                            ],
                                          ),
                                        ),
                                        if (c.isMissed && !c.missedDone)
                                          ActionChip(
                                            label: Text(
                                              c.missedOwner?.isNotEmpty == true ? '🙋 ${c.missedOwner}' : 'Call back',
                                              style: const TextStyle(fontSize: 12),
                                            ),
                                            onPressed: () => _handleMissedTap(c),
                                          ),
                                        if (c.number.isNotEmpty) ...[
                                          const SizedBox(width: 4),
                                          IconButton(
                                            style: IconButton.styleFrom(
                                              backgroundColor: AppColors.green.withValues(alpha: 0.18),
                                              foregroundColor: AppColors.green,
                                            ),
                                            icon: const Icon(Icons.call, size: 20),
                                            onPressed: () {
                                              widget.sip.call(c.number);
                                              Navigator.of(context).push(
                                                MaterialPageRoute(
                                                  builder: (_) => ActiveCallScreen(
                                                    api: widget.api,
                                                    sip: widget.sip,
                                                    remoteName: c.displayName,
                                                    remoteNumber: c.number,
                                                  ),
                                                ),
                                              );
                                            },
                                          ),
                                        ],
                                      ],
                                    ),
                                  ),
                                ),
                              );
                            },
                          ),
                        ),
        ),
      ],
    );
  }
}
