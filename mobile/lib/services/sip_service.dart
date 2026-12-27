import 'package:flutter/foundation.dart';
import 'package:flutter_webrtc/flutter_webrtc.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:sip_ua/sip_ua.dart';

class SipService extends ChangeNotifier implements SipUaHelperListener {
  static const String defaultWsUrl = 'wss://64.176.184.11.nip.io/ws';
  static const String defaultDomain = '64.176.184.11';

  final SIPUAHelper _helper = SIPUAHelper();
  Call? _currentCall;
  RegistrationStateEnum _regState = RegistrationStateEnum.NONE;
  CallStateEnum _callState = CallStateEnum.NONE;
  String _lastError = '';
  bool _muted = false;
  bool _hold = false;
  bool _speaker = false;
  bool _autoAnswerNext = false;

  Call? get currentCall => _currentCall;
  RegistrationStateEnum get regState => _regState;
  CallStateEnum get callState => _callState;
  String get lastError => _lastError;
  bool get isRegistered => _regState == RegistrationStateEnum.REGISTERED;
  bool get isMuted => _muted;
  bool get isOnHold => _hold;
  bool get isSpeakerOn => _speaker;

  VoidCallback? onIncomingCall;
  VoidCallback? onCallEnded;

  SipService() {
    _helper.addSipUaHelperListener(this);
  }

  void connect({
    required String ext,
    required String password,
    String wsUrl = defaultWsUrl,
    String domain = defaultDomain,
  }) {
    if (ext.isEmpty || password.isEmpty) return;
    _lastError = '';
    final settings = UaSettings()
      ..transportType = TransportType.WS
      ..webSocketUrl = wsUrl
      ..webSocketSettings.extraHeaders = {'Origin': 'https://voip.ihpltd.co.uk'}
      ..uri = 'sip:$ext@$domain'
      ..authorizationUser = ext
      ..password = password
      ..displayName = 'Ext $ext'
      ..userAgent = 'CallVault-Flutter/1.0'
      ..dtmfMode = DtmfMode.RFC2833
      ..register_expires = 120;
    debugPrint('[SIP] connecting ext=$ext ws=$wsUrl');
    _helper.start(settings);
  }

  void disconnect() {
    _helper.stop();
  }

  void requestAutoAnswerNext() {
    _autoAnswerNext = true;
  }

  String _normalizeDial(String num) {
    var s = num.replaceAll(RegExp(r'[^+0-9*#]'), '');
    if (s.startsWith('0')) s = '+44${s.substring(1)}';
    return s;
  }

  Future<bool> call(String target) async {
    final cleaned = _normalizeDial(target);
    if (cleaned.isEmpty) return false;
    final mic = await Permission.microphone.request();
    if (!mic.isGranted) {
      _lastError = 'Microphone permission denied';
      notifyListeners();
      return false;
    }
    if (!isRegistered) {
      _lastError = 'Not registered to PBX ($_regState)';
      notifyListeners();
      return false;
    }
    _lastError = '';
    await Helper.setSpeakerphoneOn(false);
    _speaker = false;
    await _helper.call(cleaned, voiceOnly: true);
    return true;
  }

  void answer() {
    _currentCall?.answer(_helper.buildCallOptions(true));
  }

  void hangup() {
    _currentCall?.hangup();
  }

  void toggleMute() {
    if (_currentCall == null) return;
    if (_muted) {
      _currentCall!.unmute();
    } else {
      _currentCall!.mute();
    }
    _muted = !_muted;
    notifyListeners();
  }

  void toggleHold() {
    if (_currentCall == null) return;
    if (_hold) {
      _currentCall!.unhold();
    } else {
      _currentCall!.hold();
    }
    _hold = !_hold;
    notifyListeners();
  }

  Future<void> toggleSpeaker() async {
    _speaker = !_speaker;
    await Helper.setSpeakerphoneOn(_speaker);
    notifyListeners();
  }

  void sendDtmf(String tone) {
    _currentCall?.sendDTMF(tone);
  }

  void blindTransfer(String target) {
    _currentCall?.refer(target.trim());
  }

  @override
  void registrationStateChanged(RegistrationState state) {
    _regState = state.state ?? RegistrationStateEnum.NONE;
    debugPrint('[SIP] regState=$_regState cause=${state.cause}');
    if (_regState == RegistrationStateEnum.REGISTRATION_FAILED) {
      _lastError = 'SIP registration failed: ${state.cause?.cause ?? ""}';
    }
    notifyListeners();
  }

  @override
  void callStateChanged(Call call, CallState state) {
    _callState = state.state;
    debugPrint('[SIP] callState=$_callState cause=${state.cause}');
    if (state.state == CallStateEnum.CALL_INITIATION) {
      _currentCall = call;
      _muted = false;
      _hold = false;
      if (call.direction == Direction.incoming) {
        if (_autoAnswerNext) {
          _autoAnswerNext = false;
          answer();
        } else {
          onIncomingCall?.call();
        }
      }
    } else if (state.state == CallStateEnum.ENDED || state.state == CallStateEnum.FAILED) {
      if (state.state == CallStateEnum.FAILED) {
        _lastError = 'Call failed: ${state.cause?.cause ?? ""}';
      }
      if (_currentCall?.id == call.id) {
        _currentCall = null;
        _muted = false;
        _hold = false;
        _speaker = false;
      }
      onCallEnded?.call();
    }
    notifyListeners();
  }

  @override
  void transportStateChanged(TransportState state) {
    debugPrint('[SIP] transport=${state.state} cause=${state.cause}');
  }

  @override
  void onNewMessage(SIPMessageRequest msg) {}

  @override
  void onNewNotify(Notify ntf) {}

  @override
  void onNewReinvite(ReInvite event) {}

  @override
  void dispose() {
    _helper.removeSipUaHelperListener(this);
    super.dispose();
  }
}
