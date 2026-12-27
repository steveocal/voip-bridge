import 'package:flutter/material.dart';
import 'package:sip_ua/sip_ua.dart';
import '../services/api_client.dart';
import '../services/sip_service.dart';
import '../theme.dart';
import '../widgets/dialpad_sheet.dart';
import 'activities_screen.dart';
import 'contacts_screen.dart';
import 'emails_screen.dart';
import 'history_screen.dart';
import 'settings_screen.dart';

class HomeShell extends StatefulWidget {
  final ApiClient api;
  final SipService sip;
  final VoidCallback onSignedOut;

  const HomeShell({
    super.key,
    required this.api,
    required this.sip,
    required this.onSignedOut,
  });

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _tab = 0; // 0: History, 1: Activities, 2: Contacts, 3: Emails
  int _missedBadge = 0;
  bool _vmDirect = false;
  bool _mobFirst = false;

  @override
  void initState() {
    super.initState();
    _loadRoutingBadges();
  }

  Future<void> _loadRoutingBadges() async {
    try {
      final vm = await widget.api.fetchVoicemail();
      if (mounted) {
        setState(() {
          _vmDirect = vm['direct'] == true;
          _mobFirst = vm['mobileFirst'] == true;
        });
      }
    } catch (_) {}
  }

  void _openDialpad() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => DialpadSheet(api: widget.api, sip: widget.sip),
    );
  }

  void _openSettings() {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => SettingsScreen(
          api: widget.api,
          onSignedOut: widget.onSignedOut,
          onRoutingChanged: _loadRoutingBadges,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final screens = [
      HistoryScreen(
        api: widget.api,
        sip: widget.sip,
        onMissedCount: (n) {
          if (mounted && n != _missedBadge) setState(() => _missedBadge = n);
        },
      ),
      ActivitiesScreen(api: widget.api, sip: widget.sip),
      ContactsScreen(api: widget.api, sip: widget.sip),
      EmailsScreen(api: widget.api),
    ];

    Widget navItem(int idx, IconData icon, String label, {int badge = 0}) {
      final active = _tab == idx;
      return Expanded(
        child: InkWell(
          onTap: () => setState(() => _tab = idx),
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 8),
            child: Stack(
              alignment: Alignment.center,
              children: [
                Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(icon, size: 22, color: active ? AppColors.primary : AppColors.muted),
                    const SizedBox(height: 2),
                    Text(
                      label,
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: active ? FontWeight.w600 : FontWeight.normal,
                        color: active ? AppColors.primary : AppColors.muted,
                      ),
                    ),
                  ],
                ),
                if (badge > 0)
                  Positioned(
                    top: 0,
                    right: 16,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                      decoration: BoxDecoration(color: AppColors.red, borderRadius: BorderRadius.circular(10)),
                      child: Text('$badge', style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
                    ),
                  ),
              ],
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(
        backgroundColor: AppColors.bg,
        elevation: 0,
        titleSpacing: 16,
        title: ListenableBuilder(
          listenable: widget.sip,
          builder: (_, _) {
            final dotColor = widget.sip.isRegistered
                ? AppColors.green
                : (widget.sip.regState == RegistrationStateEnum.REGISTRATION_FAILED ? AppColors.red : AppColors.amber);
            return GestureDetector(
              onTap: _openSettings,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                decoration: BoxDecoration(
                  color: AppColors.card,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: AppColors.border),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(width: 8, height: 8, decoration: BoxDecoration(color: dotColor, shape: BoxShape.circle)),
                    const SizedBox(width: 8),
                    Text('Ext ${widget.api.ext}', style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                  ],
                ),
              ),
            );
          },
        ),
        actions: [
          if (_vmDirect)
            Padding(
              padding: const EdgeInsets.only(right: 6),
              child: ActionChip(
                label: const Text('📼 VM', style: TextStyle(fontSize: 12, color: AppColors.red)),
                backgroundColor: AppColors.red.withValues(alpha: 0.15),
                onPressed: _openSettings,
              ),
            ),
          if (_mobFirst)
            Padding(
              padding: const EdgeInsets.only(right: 6),
              child: ActionChip(
                label: const Text('📱 Mob', style: TextStyle(fontSize: 12, color: AppColors.green)),
                backgroundColor: AppColors.green.withValues(alpha: 0.15),
                onPressed: _openSettings,
              ),
            ),
          IconButton(
            icon: const Icon(Icons.search, size: 22),
            onPressed: () => setState(() => _tab = 2),
          ),
          IconButton(
            icon: const Icon(Icons.settings_outlined, size: 22),
            onPressed: _openSettings,
          ),
        ],
      ),
      body: IndexedStack(index: _tab, children: screens),
      bottomNavigationBar: Container(
        decoration: const BoxDecoration(
          color: AppColors.card,
          border: Border(top: BorderSide(color: AppColors.border)),
        ),
        child: SafeArea(
          top: false,
          child: SizedBox(
            height: 62,
            child: Row(
              children: [
                navItem(0, Icons.history, 'History', badge: _missedBadge),
                navItem(1, Icons.checklist_rounded, 'Activities'),
                Expanded(
                  child: Transform.translate(
                    offset: const Offset(0, -14),
                    child: Center(
                      heightFactor: 1,
                      child: FloatingActionButton(
                        heroTag: 'dial_fab',
                        backgroundColor: AppColors.green,
                        foregroundColor: Colors.white,
                        elevation: 4,
                        onPressed: _openDialpad,
                        child: const Icon(Icons.call, size: 28),
                      ),
                    ),
                  ),
                ),
                navItem(2, Icons.people_outline, 'Contacts'),
                navItem(3, Icons.mail_outline, 'Emails'),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
