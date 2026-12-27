import 'dart:convert';
import 'dart:io';
import 'package:call_vault/models/models.dart';
import 'package:call_vault/screens/call_detail_screen.dart';
import 'package:call_vault/services/api_client.dart';
import 'package:call_vault/services/sip_service.dart';
import 'package:call_vault/theme.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  // The default test font is far wider than the real one, which would
  // overflow the tab bar. Use the SDK's Roboto.
  setUpAll(() async {
    final dir = '${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts';
    final bytes = await File('$dir/Roboto-Regular.ttf').readAsBytes();
    await (FontLoader('Roboto')..addFont(Future.value(ByteData.sublistView(bytes)))).load();
  });

  late List<String> paths;
  var known = true;

  final client = MockClient((req) async {
    paths.add(req.url.path);
    final body = switch (req.url.path) {
      '/caller-lookup' => known ? {'found': true, 'id': 7, 'name': 'Jane Smith'} : {'found': false},
      '/contacts/7' => {
          'contact': {'id': 7, 'name': 'Jane Smith', 'phone': '01283 246490', 'email': 'jane@example.com'},
          'totals': {'sales_total': 500, 'sales_count': 1},
          'calls': [
            {'call_id': 'old', 'direction': 'outgoing', 'state': 'terminated', 'duration': 65, 'partner_name': 'Jane Smith'},
          ],
        },
      '/quotations' => {
          'quotations': [
            {'id': 1, 'name': 'S00042', 'state': 'sale', 'amount_total': 500},
          ],
        },
      '/messages' => {
          'messages': [
            {'id': 1, 'subject': 'Heater quote', 'email_from': 'jane@example.com', 'body': 'Hello'},
          ],
        },
      _ => <String, dynamic>{},
    };
    return http.Response(jsonEncode(body), 200);
  });

  Future<void> openCall(WidgetTester tester, {int? partnerId}) async {
    paths = [];
    SharedPreferences.setMockInitialValues({});
    for (final name in ['com.llfbandit.record/messages', 'xyz.luan/audioplayers', 'xyz.luan/audioplayers.global']) {
      tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(MethodChannel(name), (_) async => null);
    }
    tester.view.physicalSize = const Size(360, 780);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(MaterialApp(
      theme: buildCallVaultTheme(),
      home: CallDetailScreen(
        api: ApiClient(),
        sip: SipService(),
        call: CallRecord(
          callId: 'c1', direction: 'in', number: '441283246490', name: '', startedAt: '', durationSec: 5, partnerId: partnerId,
        ),
      ),
    ));
    await tester.pumpAndSettle();
  }

  Future<void> tapTab(WidgetTester tester, String label) async {
    await tester.tap(find.widgetWithText(Tab, label).last);
    await tester.pumpAndSettle();
  }

  testWidgets('Contact is the leftmost tab and shows details, sales, emails and calls', (tester) async {
    await http.runWithClient(() async {
      await openCall(tester);
      expect(find.text('Speak Note'), findsOneWidget); // still opens on Notes
      expect(paths, isNot(contains('/contacts/7')));
      expect(tester.getTopLeft(find.widgetWithText(Tab, 'Contact')).dx, lessThan(30));
      expect(tester.getTopLeft(find.widgetWithText(Tab, 'Contact')).dx,
          lessThan(tester.getTopLeft(find.widgetWithText(Tab, 'Details')).dx));

      await tapTab(tester, 'Contact');
      expect(paths, contains('/caller-lookup'));
      expect(find.text('jane@example.com'), findsOneWidget);
      await tapTab(tester, 'Sales (1)');
      expect(find.textContaining('S00042'), findsOneWidget);
      await tapTab(tester, 'Emails (1)');
      expect(find.text('Heater quote'), findsOneWidget);
      await tapTab(tester, 'Calls (1)');
      expect(find.text('65s'), findsOneWidget);

      await tapTab(tester, 'Transcript');
      await tapTab(tester, 'Contact');
      expect(find.text('65s'), findsOneWidget); // kept, not reloaded
      expect(paths.where((p) => p == '/contacts/7').length, 1);
    }, () => client);
  });

  testWidgets('A linked call skips the number lookup', (tester) async {
    await http.runWithClient(() async {
      await openCall(tester, partnerId: 7);
      await tapTab(tester, 'Contact');
      expect(paths, isNot(contains('/caller-lookup')));
      expect(find.text('jane@example.com'), findsOneWidget);
    }, () => client);
  });

  testWidgets('An unknown number says so', (tester) async {
    known = false;
    addTearDown(() => known = true);
    await http.runWithClient(() async {
      await openCall(tester);
      await tapTab(tester, 'Contact');
      expect(find.text('No contact found for this number'), findsOneWidget);
    }, () => client);
  });
}
