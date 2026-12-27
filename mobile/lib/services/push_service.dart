import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter_callkit_incoming/entities/entities.dart';
import 'package:flutter_callkit_incoming/flutter_callkit_incoming.dart';
import 'api_client.dart';
import 'sip_service.dart';

@pragma('vm:entry-point')
Future<void> firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  await Firebase.initializeApp();
  await PushService.showIncomingCallNotification(message.data);
}

class PushService {
  static Future<void> init(ApiClient api, SipService sip) async {
    try {
      await Firebase.initializeApp();
    } catch (_) {
      return;
    }

    FirebaseMessaging.onBackgroundMessage(firebaseMessagingBackgroundHandler);
    final messaging = FirebaseMessaging.instance;
    await messaging.requestPermission(alert: true, badge: true, sound: true);

    final token = await messaging.getToken();
    if (token != null && api.ext.isNotEmpty) {
      await api.registerPushToken(token, api.ext);
    }

    messaging.onTokenRefresh.listen((newToken) {
      if (api.ext.isNotEmpty) {
        api.registerPushToken(newToken, api.ext);
      }
    });

    FirebaseMessaging.onMessage.listen((msg) {
      if (!sip.isRegistered) {
        showIncomingCallNotification(msg.data);
      }
    });

    FlutterCallkitIncoming.onEvent.listen((event) {
      if (event == null) return;
      if (event.eventName == CallEventConstants.actionCallAccept) {
        sip.requestAutoAnswerNext();
        if (!sip.isRegistered && api.savedPassword.isNotEmpty) {
          sip.connect(ext: api.ext, password: api.savedPassword);
        }
      } else if (event.eventName == CallEventConstants.actionCallDecline) {
        sip.hangup();
      }
    });
  }

  static Future<void> showIncomingCallNotification(Map<String, dynamic> data) async {
    final caller = (data['caller_name'] ?? data['caller'] ?? 'Incoming call').toString();
    final handle = (data['caller'] ?? '').toString();
    final callId = (data['call_id'] ?? DateTime.now().millisecondsSinceEpoch.toString()).toString();

    final params = CallKitParams(
      id: callId,
      nameCaller: caller,
      appName: 'Call Vault',
      handle: handle,
      type: 0,
      duration: 30000,
      android: const AndroidParams(
        isCustomNotification: true,
        isShowLogo: false,
        ringtonePath: 'system_ringtone_default',
        backgroundColor: '#0A0A0A',
        actionColor: '#10B981',
        isShowFullLockedScreen: true,
      ),
    );
    await FlutterCallkitIncoming.showCallkitIncoming(params);
  }
}
