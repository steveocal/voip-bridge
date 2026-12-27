import 'package:flutter/material.dart';
import '../services/api_client.dart';
import '../theme.dart';

class SettingsScreen extends StatefulWidget {
  final ApiClient api;
  final VoidCallback onSignedOut;
  final VoidCallback onRoutingChanged;

  const SettingsScreen({
    super.key,
    required this.api,
    required this.onSignedOut,
    required this.onRoutingChanged,
  });

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  bool _vmDirect = false;
  bool _mobFirst = false;
  bool _simAuto = true;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final vm = await widget.api.fetchVoicemail();
      final st = await widget.api.fetchSettings();
      if (!mounted) return;
      setState(() {
        _vmDirect = vm['direct'] == true;
        _mobFirst = vm['mobileFirst'] == true;
        _simAuto = st['simAuto'] != false;
        _loading = false;
      });
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: AppColors.bg,
        title: const Text('Mobile Settings', style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Card(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Padding(
                        padding: EdgeInsets.fromLTRB(16, 14, 16, 4),
                        child: Text('PERSONAL CALL ROUTING', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.muted)),
                      ),
                      SwitchListTile(
                        title: const Text('Straight to voicemail'),
                        subtitle: const Text('Your phones stay silent; callers hear your greeting', style: TextStyle(fontSize: 13, color: AppColors.muted)),
                        value: _vmDirect,
                        onChanged: (v) async {
                          setState(() => _vmDirect = v);
                          await widget.api.setVoicemailRouting(direct: v);
                          widget.onRoutingChanged();
                        },
                      ),
                      const Divider(height: 1),
                      SwitchListTile(
                        title: const Text('Ring my mobile first'),
                        subtitle: const Text('Ring mobile immediately alongside desk phones', style: TextStyle(fontSize: 13, color: AppColors.muted)),
                        value: _mobFirst,
                        onChanged: (v) async {
                          setState(() => _mobFirst = v);
                          await widget.api.setVoicemailRouting(mobileFirst: v);
                          widget.onRoutingChanged();
                        },
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                Card(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Padding(
                        padding: EdgeInsets.fromLTRB(16, 14, 16, 4),
                        child: Text('ACCOUNT & DEVICE', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.muted)),
                      ),
                      ListTile(
                        title: const Text('Signed in as'),
                        trailing: Text('${widget.api.userName} (Ext ${widget.api.ext})', style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.w600)),
                      ),
                      const Divider(height: 1),
                      SwitchListTile(
                        title: const Text('Phone contacts call from SIM'),
                        value: _simAuto,
                        onChanged: (v) async {
                          setState(() => _simAuto = v);
                          await widget.api.updateSettings({'simAuto': v});
                        },
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(14),
                    child: Text(
                      'Reports, Parameters, Call Limits, Retention, Privacy (GDPR) & Audit Log are managed on the Web Dashboard.',
                      textAlign: TextAlign.center,
                      style: const TextStyle(fontSize: 13, color: AppColors.muted),
                    ),
                  ),
                ),
                const SizedBox(height: 18),
                OutlinedButton.icon(
                  onPressed: () async {
                    await widget.api.logout();
                    if (context.mounted) {
                      Navigator.of(context).pop();
                      widget.onSignedOut();
                    }
                  },
                  icon: const Icon(Icons.logout, color: AppColors.red),
                  label: const Text('Sign out', style: TextStyle(color: AppColors.red)),
                  style: OutlinedButton.styleFrom(
                    minimumSize: const Size.fromHeight(48),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                ),
              ],
            ),
    );
  }
}
