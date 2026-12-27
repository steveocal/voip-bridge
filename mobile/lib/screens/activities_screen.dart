import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_client.dart';
import '../services/sip_service.dart';
import '../theme.dart';
import 'call_screens.dart';

class ActivitiesScreen extends StatefulWidget {
  final ApiClient api;
  final SipService sip;

  const ActivitiesScreen({super.key, required this.api, required this.sip});

  @override
  State<ActivitiesScreen> createState() => _ActivitiesScreenState();
}

class _ActivitiesScreenState extends State<ActivitiesScreen> {
  List<ActivityItem> _items = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final list = await widget.api.fetchActivities();
      if (mounted) {
        setState(() {
          _items = list;
          _loading = false;
        });
      }
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_items.isEmpty) return const Center(child: Text('No upcoming activities', style: TextStyle(color: AppColors.muted)));

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView.separated(
        padding: const EdgeInsets.only(bottom: 90),
        itemCount: _items.length,
        separatorBuilder: (_, _) => const Divider(height: 1, thickness: 1, color: Color(0xFF555555)),
        itemBuilder: (_, i) {
          final a = _items[i];
          final accent = a.kind == 'overdue'
              ? AppColors.red
              : (a.kind == 'event' ? AppColors.primary : AppColors.amber);

          return Container(
            decoration: BoxDecoration(
              border: Border(left: BorderSide(color: accent, width: 3)),
            ),
            child: ListTile(
              contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 2),
              title: Text(a.title, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
              subtitle: Text('${a.partnerName} • ${a.dueDate}', maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
              trailing: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  if (a.kind != 'event')
                    IconButton(
                      icon: const Icon(Icons.check_circle_outline, size: 22),
                      onPressed: () async {
                        await widget.api.completeActivity(a.id);
                        _load();
                      },
                    ),
                  if (a.phone != null && a.phone!.isNotEmpty)
                    IconButton(
                      icon: const Icon(Icons.call, color: AppColors.green, size: 22),
                      onPressed: () {
                        widget.sip.call(a.phone!);
                        Navigator.of(context).push(
                          MaterialPageRoute(
                            builder: (_) => ActiveCallScreen(
                              api: widget.api,
                              sip: widget.sip,
                              remoteName: a.partnerName.isNotEmpty ? a.partnerName : a.title,
                              remoteNumber: a.phone!,
                            ),
                          ),
                        );
                      },
                    ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}
