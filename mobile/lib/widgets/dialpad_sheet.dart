import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../models/models.dart';
import '../services/api_client.dart';
import '../services/sip_service.dart';
import '../theme.dart';
import '../screens/call_screens.dart';

class DialpadSheet extends StatefulWidget {
  final ApiClient api;
  final SipService sip;
  final String initialNumber;

  const DialpadSheet({super.key, required this.api, required this.sip, this.initialNumber = ''});

  @override
  State<DialpadSheet> createState() => _DialpadSheetState();
}

class _DialpadSheetState extends State<DialpadSheet> {
  late String _digits;
  List<ContactItem> _matches = [];

  @override
  void initState() {
    super.initState();
    _digits = widget.initialNumber;
    if (_digits.isNotEmpty) _lookupT9();
  }

  Future<void> _lookupT9() async {
    if (_digits.isEmpty) {
      setState(() => _matches = []);
      return;
    }
    try {
      final res = await widget.api.searchT9(_digits);
      if (mounted) setState(() => _matches = res.take(3).toList());
    } catch (_) {}
  }

  void _tapKey(String k) {
    setState(() => _digits += k);
    _lookupT9();
  }

  void _backspace() {
    if (_digits.isEmpty) return;
    setState(() => _digits = _digits.substring(0, _digits.length - 1));
    _lookupT9();
  }

  void _clear() {
    setState(() {
      _digits = '';
      _matches = [];
    });
  }

  void _callVoip([String? target, String? name]) {
    final num = (target ?? _digits).trim();
    if (num.isEmpty) return;
    widget.sip.call(num);
    Navigator.of(context).pop();
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => ActiveCallScreen(
          api: widget.api,
          sip: widget.sip,
          remoteName: name ?? num,
          remoteNumber: num,
        ),
      ),
    );
  }

  Future<void> _callSim([String? target]) async {
    final num = (target ?? _digits).trim();
    if (num.isEmpty) return;
    final uri = Uri(scheme: 'tel', path: num);
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    }
  }

  Future<void> _callViaMobile() async {
    final num = _digits.trim();
    if (num.isEmpty) return;
    try {
      await widget.api.mobileCall(num);
      if (mounted) {
        Navigator.of(context).pop();
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Ringing your mobile to connect to $num…')),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Mobile call failed: $e')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    const keys = [
      ('1', ''), ('2', 'ABC'), ('3', 'DEF'),
      ('4', 'GHI'), ('5', 'JKL'), ('6', 'MNO'),
      ('7', 'PQRS'), ('8', 'TUV'), ('9', 'WXYZ'),
      ('*', ''), ('0', '+'), ('#', ''),
    ];

    return Container(
      decoration: const BoxDecoration(
        color: AppColors.card,
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
        border: Border(top: BorderSide(color: AppColors.border)),
      ),
      padding: EdgeInsets.fromLTRB(16, 10, 16, 16 + MediaQuery.of(context).padding.bottom),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 40,
            height: 4,
            margin: const EdgeInsets.only(bottom: 12),
            decoration: BoxDecoration(color: AppColors.border, borderRadius: BorderRadius.circular(2)),
          ),
          if (_matches.isNotEmpty) ...[
            ..._matches.map((c) => ListTile(
                  dense: true,
                  contentPadding: const EdgeInsets.symmetric(horizontal: 10),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  tileColor: AppColors.bg,
                  title: Text(c.name, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
                  subtitle: Text(c.primaryNumber, style: const TextStyle(color: AppColors.muted, fontSize: 13)),
                  trailing: const Text('Call', style: TextStyle(color: AppColors.green, fontWeight: FontWeight.bold)),
                  onTap: () => _callVoip(c.primaryNumber, c.name),
                )),
            const SizedBox(height: 8),
          ],
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
            decoration: BoxDecoration(
              color: AppColors.bg,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.border),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    _digits.isEmpty ? 'Number or T9 name' : _digits,
                    style: TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.w600,
                      color: _digits.isEmpty ? AppColors.muted : AppColors.text,
                    ),
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.backspace_outlined, size: 20),
                  onPressed: _backspace,
                ),
                if (_digits.isNotEmpty)
                  IconButton(
                    icon: const Icon(Icons.close, size: 20),
                    onPressed: _clear,
                  ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          GridView.count(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            crossAxisCount: 3,
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 1.85,
            children: keys.map((k) {
              return InkWell(
                borderRadius: BorderRadius.circular(16),
                onTap: () => _tapKey(k.$1),
                onLongPress: k.$1 == '0' ? () => _tapKey('+') : null,
                child: Container(
                  decoration: BoxDecoration(
                    color: AppColors.bg,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: AppColors.border),
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(k.$1, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w600)),
                      if (k.$2.isNotEmpty)
                        Text(k.$2, style: const TextStyle(fontSize: 9, letterSpacing: 1.5, color: AppColors.muted)),
                    ],
                  ),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              OutlinedButton(
                onPressed: _callViaMobile,
                style: OutlinedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                ),
                child: const Text('Mob', style: TextStyle(fontSize: 13)),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: FilledButton.icon(
                  onPressed: _digits.isEmpty ? null : () => _callVoip(),
                  icon: const Icon(Icons.call),
                  label: const Text('Call (VoIP)', style: TextStyle(fontWeight: FontWeight.bold)),
                  style: FilledButton.styleFrom(
                    backgroundColor: AppColors.green,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              OutlinedButton(
                onPressed: _digits.isEmpty ? null : () => _callSim(),
                style: OutlinedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                ),
                child: const Text('SIM', style: TextStyle(fontSize: 13)),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
