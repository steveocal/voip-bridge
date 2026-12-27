import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../models/models.dart';

class ApiClient {
  static const String baseUrl = 'https://voip-bridge.wandering-mode-c597.workers.dev';
  static const _kTokenKey = 'vb_session_token';
  static const _kExtKey = 'vb_ext';
  static const _kNameKey = 'vb_user_name';
  static const _kPassKey = 'vb_sip_pass';

  String _token = '';
  String _ext = '';
  String _userName = '';
  String _password = '';

  String get token => _token;
  String get ext => _ext;
  String get userName => _userName;
  String get savedPassword => _password;
  bool get isLoggedIn => _token.isNotEmpty;

  Future<void> loadSavedSession() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString(_kTokenKey) ?? '';
    _ext = prefs.getString(_kExtKey) ?? '';
    _userName = prefs.getString(_kNameKey) ?? '';
    _password = prefs.getString(_kPassKey) ?? '';
  }

  Future<UserSession> login(String ext, String password) async {
    final res = await http.post(
      Uri.parse('$baseUrl/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'ext': ext.trim(), 'password': password}),
    );
    final body = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode >= 400 || body['token'] == null) {
      throw Exception(body['error'] ?? 'Sign-in failed (${res.statusCode})');
    }
    final session = UserSession.fromLoginJson(body, ext.trim());
    _token = session.token;
    _ext = session.ext;
    _userName = session.name;
    _password = password;

    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kTokenKey, _token);
    await prefs.setString(_kExtKey, _ext);
    await prefs.setString(_kNameKey, _userName);
    await prefs.setString(_kPassKey, password);
    return session;
  }

  Future<void> logout() async {
    _token = '';
    _ext = '';
    _userName = '';
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_kTokenKey);
    await prefs.remove(_kPassKey);
  }

  Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        if (_token.isNotEmpty) 'Authorization': 'Bearer $_token',
      };

  Future<dynamic> _get(String path) async {
    final res = await http.get(Uri.parse('$baseUrl$path'), headers: _headers);
    if (res.statusCode >= 400) {
      throw Exception('GET $path failed (${res.statusCode})');
    }
    if (res.body.isEmpty) return {};
    return jsonDecode(res.body);
  }

  Future<dynamic> _post(String path, Map<String, dynamic> data) async {
    final res = await http.post(
      Uri.parse('$baseUrl$path'),
      headers: _headers,
      body: jsonEncode(data),
    );
    if (res.statusCode >= 400) {
      throw Exception('POST $path failed (${res.statusCode})');
    }
    if (res.body.isEmpty) return {};
    return jsonDecode(res.body);
  }

  Future<List<CallRecord>> fetchCallHistory({String? q, bool missedOnly = false}) async {
    final params = <String>[];
    if (q != null && q.trim().isNotEmpty) params.add('q=${Uri.encodeQueryComponent(q.trim())}');
    if (missedOnly) params.add('missed=1');
    final qs = params.isEmpty ? '' : '?${params.join('&')}';
    final data = await _get('/call-history$qs');
    final list = (data is Map ? data['calls'] : data) as List? ?? [];
    return list.map((e) => CallRecord.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<void> hideCall(String callId) async {
    await _post('/call-history/hide', {'call_id': callId, 'hidden': true});
  }

  Future<void> missedAction(List<int> ids, String action) async {
    if (ids.isEmpty) return;
    await _post('/call-history/missed', {'ids': ids, 'action': action, 'force': true});
  }

  Future<void> setCallImportant(String callId, bool important) async {
    await _post('/call-important', {'call_id': callId, 'important': important});
  }

  Future<void> blockNumber(String number, {String reason = ''}) async {
    await _post('/blocked', {'number': number, 'label': reason});
  }

  Future<Map<String, dynamic>> fetchCallNotes(String callId) async {
    final data = await _get('/call-notes?call_id=${Uri.encodeQueryComponent(callId)}');
    return (data as Map<String, dynamic>?) ?? {};
  }

  Future<void> saveCallNotes(String callId, String notesHtml) async {
    await _post('/call-notes', {'call_id': callId, 'notes_html': notesHtml});
  }

  Future<void> addCallNote(String callId, String text, {String? followUpDate}) async {
    await _post('/call-notes/add', {
      'call_id': callId,
      'text': text,
      if (followUpDate != null) 'followup_date': followUpDate,
    });
  }

  Future<Map<String, dynamic>> fetchTranscript(String callId) async {
    final data = await _get('/transcript?call_id=${Uri.encodeQueryComponent(callId)}');
    return (data as Map<String, dynamic>?) ?? {};
  }

  Future<List<ContactItem>> fetchContacts({String query = ''}) async {
    final qs = query.trim().isNotEmpty ? '?q=${Uri.encodeQueryComponent(query.trim())}&limit=200' : '?limit=200';
    final data = await _get('/contacts/cache$qs');
    final list = (data is Map ? data['contacts'] : data) as List? ?? [];
    return list.map((e) => ContactItem.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<List<ContactItem>> searchT9(String digits) async {
    if (digits.trim().isEmpty) return [];
    final data = await _get('/contacts/cache?q=${Uri.encodeQueryComponent(digits.trim())}&limit=10');
    final list = (data is Map ? data['contacts'] : data) as List? ?? [];
    return list.map((e) => ContactItem.fromJson(e as Map<String, dynamic>)).toList();
  }

  /// Odoo contact id for a phone number, or null when nobody has it.
  Future<int?> lookupContactId(String number) async {
    if (number.trim().isEmpty) return null;
    final data = await _get('/caller-lookup?number=${Uri.encodeQueryComponent(number.trim())}');
    return data is Map && data['found'] == true ? (data['id'] as num?)?.toInt() : null;
  }

  Future<ContactDetail> fetchContactDetail(int id) async {
    final data = await _get('/contacts/$id');
    return ContactDetail.fromJson(data as Map<String, dynamic>);
  }

  Future<void> renameContact(int id, String newName) async {
    await _post('/contacts/$id', {'name': newName.trim()});
  }

  Future<List<QuotationItem>> fetchQuotations(int contactId) async {
    final data = await _get('/quotations?contact=$contactId');
    final list = (data is Map ? data['quotations'] : data) as List? ?? [];
    return list.map((e) => QuotationItem.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<List<EmailMessage>> fetchContactMessages(int contactId) async {
    final data = await _get('/messages?contact=$contactId');
    final list = (data is Map ? data['messages'] : data) as List? ?? [];
    return list.map((e) => EmailMessage.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<List<ContactItem>> getFavouriteContacts() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString('vb_fav_items');
    if (raw == null || raw.isEmpty) return [];
    final list = jsonDecode(raw) as List? ?? [];
    return list.map((e) => ContactItem.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<Set<String>> getFavouriteKeys() async {
    final items = await getFavouriteContacts();
    return items.map((c) => c.favKey).toSet();
  }

  Future<List<ContactItem>> toggleFavouriteContact(ContactItem contact) async {
    final prefs = await SharedPreferences.getInstance();
    final items = await getFavouriteContacts();
    final idx = items.indexWhere((c) => c.favKey == contact.favKey);
    if (idx >= 0) {
      items.removeAt(idx);
    } else {
      items.add(contact);
    }
    await prefs.setString('vb_fav_items', jsonEncode(items.map((c) => c.toJson()).toList()));
    return items;
  }

  Future<List<EmailMessage>> fetchRecentEmails() async {
    final data = await _get('/messages/recent');
    final list = (data is Map ? data['messages'] : data) as List? ?? [];
    return list.map((e) => EmailMessage.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<void> sendEmail(String to, String subject, String body) async {
    await _post('/send-message', {'to': to, 'subject': subject, 'body': body});
  }

  Future<List<ActivityItem>> fetchActivities() async {
    final data = await _get('/activities');
    final list = (data is Map ? data['activities'] : data) as List? ?? [];
    return list.map((e) => ActivityItem.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<void> completeActivity(int id) async {
    await _post('/activities/$id/done', {});
  }

  Future<List<PresenceExt>> fetchPresence() async {
    final data = await _get('/presence');
    final list = (data is Map ? data['extensions'] : data) as List? ?? [];
    return list.map((e) => PresenceExt.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<void> mobileCall(String number) async {
    await _post('/mobile-call', {'number': number});
  }

  Future<Map<String, dynamic>> fetchSettings() async {
    final data = await _get('/settings');
    return (data as Map<String, dynamic>?) ?? {};
  }

  Future<void> updateSettings(Map<String, dynamic> patch) async {
    await _post('/settings', patch);
  }

  Future<Map<String, dynamic>> fetchVoicemail() async {
    final data = await _get('/voicemail');
    return (data as Map<String, dynamic>?) ?? {};
  }

  Future<void> setVoicemailRouting({bool? direct, bool? mobileFirst, int? greetingId}) async {
    await _post('/voicemail', {
      if (direct != null) 'direct': direct,
      if (mobileFirst != null) 'mobileFirst': mobileFirst,
      if (greetingId != null) 'greetingId': greetingId,
    });
  }

  Future<void> registerPushToken(String fcmToken, String extension) async {
    await http.post(
      Uri.parse('$baseUrl/push/register'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'token': fcmToken, 'extension': extension}),
    );
  }

  String recordingUrl(String callId) =>
      '$baseUrl/recording?call_id=${Uri.encodeQueryComponent(callId)}';

  Future<String> uploadVoiceNote(String callId, List<int> audioBytes) async {
    final res = await http.post(
      Uri.parse('$baseUrl/call-notes/voice?call_id=${Uri.encodeQueryComponent(callId)}'),
      headers: {
        'Content-Type': 'audio/mp4',
        if (_token.isNotEmpty) 'Authorization': 'Bearer $_token',
      },
      body: audioBytes,
    );
    if (res.statusCode >= 400) {
      throw Exception('Voice note failed (${res.statusCode})');
    }
    final body = jsonDecode(res.body) as Map<String, dynamic>;
    return (body['text'] ?? '').toString();
  }
}
