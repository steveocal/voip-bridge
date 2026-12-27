import 'package:flutter/material.dart';
import 'screens/call_screens.dart';
import 'screens/home_shell.dart';
import 'screens/login_screen.dart';
import 'services/api_client.dart';
import 'services/push_service.dart';
import 'services/sip_service.dart';
import 'theme.dart';

void main() {
  runApp(const CallVaultApp());
}

class CallVaultApp extends StatefulWidget {
  const CallVaultApp({super.key});

  @override
  State<CallVaultApp> createState() => _CallVaultAppState();
}

class _CallVaultAppState extends State<CallVaultApp> {
  final _api = ApiClient();
  final _sip = SipService();
  final _navKey = GlobalKey<NavigatorState>();
  bool _ready = false;

  @override
  void initState() {
    super.initState();
    _sip.onIncomingCall = _handleIncomingCall;
    _init();
  }

  Future<void> _init() async {
    await _api.loadSavedSession();
    if (_api.isLoggedIn) {
      _connectServices();
    }
    if (mounted) setState(() => _ready = true);
  }

  void _connectServices() {
    if (_api.savedPassword.isNotEmpty) {
      _sip.connect(ext: _api.ext, password: _api.savedPassword);
    }
    PushService.init(_api, _sip);
  }

  void _handleIncomingCall() {
    final call = _sip.currentCall;
    if (call == null) return;
    final remote = call.remote_identity ?? 'Unknown';
    final name = call.remote_display_name?.isNotEmpty == true ? call.remote_display_name! : remote;
    _navKey.currentState?.push(
      MaterialPageRoute(
        builder: (_) => IncomingCallScreen(
          api: _api,
          sip: _sip,
          callerName: name,
          callerNumber: remote,
        ),
      ),
    );
  }

  @override
  void dispose() {
    _sip.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      navigatorKey: _navKey,
      title: 'Call Vault',
      debugShowCheckedModeBanner: false,
      theme: buildCallVaultTheme(),
      home: !_ready
          ? const Scaffold(body: Center(child: CircularProgressIndicator()))
          : _api.isLoggedIn
              ? HomeShell(
                  api: _api,
                  sip: _sip,
                  onSignedOut: () {
                    _sip.disconnect();
                    setState(() {});
                  },
                )
              : LoginScreen(
                  api: _api,
                  onSignedIn: () {
                    _connectServices();
                    setState(() {});
                  },
                ),
    );
  }
}
