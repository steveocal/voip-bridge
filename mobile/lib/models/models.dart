class UserSession {
  final String token;
  final int id;
  final String name;
  final String ext;

  const UserSession({
    required this.token,
    required this.id,
    required this.name,
    required this.ext,
  });

  factory UserSession.fromLoginJson(Map<String, dynamic> json, String ext) {
    final user = (json['user'] as Map<String, dynamic>?) ?? {};
    return UserSession(
      token: (json['token'] ?? '') as String,
      id: (user['id'] as num?)?.toInt() ?? 0,
      name: (user['name'] ?? 'Ext $ext') as String,
      ext: (user['extension'] ?? ext).toString(),
    );
  }
}

class CallRecord {
  final int? rowId;
  final List<int> legIds;
  final String callId;
  final String direction; // 'in' | 'out' | 'missed'
  final String number;
  final String name;
  final String startedAt;
  final int durationSec;
  final bool hasRecording;
  final bool hasTranscript;
  final bool hasNotes;
  final bool isVoicemail;
  final bool isSim;
  final bool isImportant;
  final bool isSpam;
  final String? missedOwner;
  final bool missedDone;
  final int? partnerId;

  const CallRecord({
    this.rowId,
    this.legIds = const [],
    required this.callId,
    required this.direction,
    required this.number,
    required this.name,
    required this.startedAt,
    required this.durationSec,
    this.hasRecording = false,
    this.hasTranscript = false,
    this.hasNotes = false,
    this.isVoicemail = false,
    this.isSim = false,
    this.isImportant = false,
    this.isSpam = false,
    this.missedOwner,
    this.missedDone = false,
    this.partnerId,
  });

  bool get isMissed => direction == 'missed';
  String get displayName => name.trim().isNotEmpty ? name : (number.isNotEmpty ? number : 'Withheld');

  static bool _flag(dynamic v) => v == true || v == 1 || v == '1';

  factory CallRecord.fromJson(Map<String, dynamic> j) {
    final dirRaw = (j['direction'] ?? '').toString().toLowerCase();
    final state = (j['state'] ?? '').toString().toLowerCase();
    final dur = (j['duration'] as num?)?.toInt() ?? 0;
    final isMissed = state == 'missed' ||
        ((dirRaw == 'incoming' || dirRaw == 'inbound') && state != 'done' && dur <= 0 && !_flag(j['voicemail']));
    final dir = isMissed
        ? 'missed'
        : ((dirRaw == 'outgoing' || dirRaw == 'outbound' || dirRaw == 'out') ? 'out' : 'in');

    final rawStart = j['start_date'] ?? j['started_at'] ?? j['create_date'] ?? '';
    final startedAt = rawStart is num ? rawStart.toInt().toString() : rawStart.toString();
    final rowId = (j['id'] as num?)?.toInt();
    final rawLegs = j['leg_ids'];
    final legIds = rawLegs is List
        ? rawLegs.map((e) => (e as num?)?.toInt()).whereType<int>().toList()
        : (rowId != null ? [rowId] : <int>[]);

    return CallRecord(
      rowId: rowId,
      legIds: legIds,
      callId: (j['call_id'] ?? j['id'] ?? '').toString(),
      direction: dir,
      number: (j['phone_number'] ?? j['number'] ?? j['caller'] ?? j['did'] ?? '').toString(),
      name: (j['partner_name'] ?? j['name'] ?? j['caller_name'] ?? '').toString(),
      startedAt: startedAt,
      durationSec: dur,
      hasRecording: _flag(j['has_recording']) || j['recording_url'] != null,
      hasTranscript: _flag(j['has_transcript']) || (j['transcript']?.toString().isNotEmpty ?? false),
      hasNotes: _flag(j['has_notes']) || (j['notes']?.toString().isNotEmpty ?? false),
      isVoicemail: _flag(j['voicemail']) || _flag(j['is_voicemail']),
      isSim: _flag(j['sim']) || j['source'] == 'sim',
      isImportant: _flag(j['important']),
      isSpam: _flag(j['spam']) || _flag(j['is_spam']),
      missedOwner: (j['own_name'] ?? j['missed_owner'] ?? j['missed_by'])?.toString(),
      missedDone: j['done_at'] != null || j['returned_at'] != null || _flag(j['missed_done']),
      partnerId: (j['partner_id'] as num?)?.toInt(),
    );
  }
}

class ContactItem {
  final int? id;
  final String name;
  final String phone;
  final String mobile;
  final String email;
  final String source; // 'odoo' | 'phone' | 'gmail'
  final bool isFavourite;

  const ContactItem({
    this.id,
    required this.name,
    required this.phone,
    this.mobile = '',
    this.email = '',
    this.source = 'odoo',
    this.isFavourite = false,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'phone': phone,
        'mobile': mobile,
        'email': email,
        'source': source,
        'fav': isFavourite,
      };
  String get primaryNumber => mobile.isNotEmpty ? mobile : phone;
  String get favKey => id != null ? 'id:$id' : 'num:$primaryNumber';

  static String _str(dynamic v) => (v == null || v == false || v == 'false') ? '' : v.toString().trim();

  factory ContactItem.fromJson(Map<String, dynamic> j) {
    return ContactItem(
      id: (j['id'] as num?)?.toInt(),
      name: _str(j['name']).isNotEmpty ? _str(j['name']) : 'Unknown',
      phone: _str(j['phone']),
      mobile: _str(j['mobile']),
      email: _str(j['email']),
      source: _str(j['source']).isNotEmpty ? _str(j['source']) : 'odoo',
      isFavourite: j['fav'] == true || j['favourite'] == true,
    );
  }
}

class ContactDetail {
  final int id;
  final String name;
  final String phone;
  final String mobile;
  final String email;
  final String address;
  final double salesTotal;
  final int salesCount;
  final double invoicedTotal;
  final List<CallRecord> calls;

  const ContactDetail({
    required this.id,
    required this.name,
    required this.phone,
    required this.mobile,
    required this.email,
    required this.address,
    this.salesTotal = 0,
    this.salesCount = 0,
    this.invoicedTotal = 0,
    this.calls = const [],
  });

  factory ContactDetail.fromJson(Map<String, dynamic> j) {
    String s(dynamic v) => (v == null || v == false || v == 'false') ? '' : v.toString().trim();
    final c = (j['contact'] is Map<String, dynamic>) ? j['contact'] as Map<String, dynamic> : j;
    final t = (j['totals'] is Map<String, dynamic>) ? j['totals'] as Map<String, dynamic> : j;
    final addrParts = [s(c['street']), s(c['street2']), s(c['city']), s(c['zip'])].where((x) => x.isNotEmpty).toList();
    final addr = s(c['address']).isNotEmpty ? s(c['address']) : addrParts.join(', ');
    return ContactDetail(
      id: (c['id'] as num?)?.toInt() ?? 0,
      name: s(c['name']),
      phone: s(c['phone']),
      mobile: s(c['mobile']),
      email: s(c['email']),
      address: addr,
      salesTotal: (t['sales_total'] as num?)?.toDouble() ?? 0,
      salesCount: (t['sales_count'] as num?)?.toInt() ?? 0,
      invoicedTotal: (t['invoiced_total'] as num?)?.toDouble() ?? 0,
      calls: (j['calls'] is List ? j['calls'] as List : const [])
          .whereType<Map<String, dynamic>>()
          .map(CallRecord.fromJson)
          .toList(),
    );
  }
}

class EmailMessage {
  final String id;
  final String from;
  final String to;
  final String subject;
  final String snippet;
  final String date;
  final bool unread;
  final String body;

  const EmailMessage({
    required this.id,
    required this.from,
    required this.to,
    required this.subject,
    required this.snippet,
    required this.date,
    this.unread = false,
    this.body = '',
  });

  factory EmailMessage.fromJson(Map<String, dynamic> j) {
    final rawBody = (j['body'] ?? j['text'] ?? '').toString();
    final plain = rawBody.replaceAll(RegExp(r'<[^>]*>'), ' ').replaceAll(RegExp(r'\s+'), ' ').trim();
    final snip = (j['snippet'] ?? j['preview'] ?? '').toString();
    return EmailMessage(
      id: (j['id'] ?? j['gmail_id'] ?? '').toString(),
      from: (j['email_from'] ?? j['from'] ?? j['author'] ?? j['author_name'] ?? '').toString(),
      to: (j['to'] ?? '').toString(),
      subject: (j['subject'] ?? '(No subject)').toString(),
      snippet: snip.isNotEmpty ? snip : plain,
      date: (j['date'] ?? j['create_date'] ?? j['created_at'] ?? '').toString(),
      unread: j['unread'] == true,
      body: plain.isNotEmpty ? plain : rawBody,
    );
  }
}

class QuotationItem {
  final int id;
  final String name;
  final String state;
  final double amountTotal;
  final String dateOrder;
  final String itemsSummary;

  const QuotationItem({
    required this.id,
    required this.name,
    required this.state,
    required this.amountTotal,
    required this.dateOrder,
    required this.itemsSummary,
  });

  factory QuotationItem.fromJson(Map<String, dynamic> j) {
    return QuotationItem(
      id: (j['id'] as num?)?.toInt() ?? 0,
      name: (j['name'] ?? '').toString(),
      state: (j['state'] ?? '').toString(),
      amountTotal: (j['amount_total'] as num?)?.toDouble() ?? 0,
      dateOrder: (j['date_order'] ?? '').toString(),
      itemsSummary: (j['items_summary'] ?? '').toString(),
    );
  }
}

class ActivityItem {
  final int id;
  final String title;
  final String partnerName;
  final String dueDate;
  final String kind; // 'overdue' | 'today' | 'upcoming' | 'event'
  final String? phone;
  final String? meetUrl;

  const ActivityItem({
    required this.id,
    required this.title,
    required this.partnerName,
    required this.dueDate,
    required this.kind,
    this.phone,
    this.meetUrl,
  });

  factory ActivityItem.fromJson(Map<String, dynamic> j) {
    final isEvent = j['type'] == 'event' || j['kind'] == 'event';
    return ActivityItem(
      id: (j['id'] as num?)?.toInt() ?? 0,
      title: (j['summary'] ?? j['title'] ?? 'Follow up').toString(),
      partnerName: (j['partner_name'] ?? j['res_name'] ?? '').toString(),
      dueDate: (j['date_deadline'] ?? j['start'] ?? '').toString(),
      kind: isEvent ? 'event' : (j['state'] ?? 'today').toString(),
      phone: j['phone']?.toString(),
      meetUrl: j['meet_url']?.toString(),
    );
  }
}

class PresenceExt {
  final String ext;
  final String name;
  final String state; // 'free' | 'busy' | 'ringing' | 'app' | 'offline'

  const PresenceExt({required this.ext, required this.name, required this.state});

  factory PresenceExt.fromJson(Map<String, dynamic> j) {
    return PresenceExt(
      ext: (j['ext'] ?? j['extension'] ?? '').toString(),
      name: (j['name'] ?? j['owner'] ?? '').toString(),
      state: (j['state'] ?? 'offline').toString(),
    );
  }
}
