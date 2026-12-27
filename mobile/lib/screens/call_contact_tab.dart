import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_client.dart';
import '../services/sip_service.dart';
import '../theme.dart';
import 'contact_detail_screen.dart';

/// A call's Contact tab: the caller's details, sales, emails and calls.
/// Calls not yet linked to a contact are looked up by number.
class CallContactTab extends StatefulWidget {
  final ApiClient api;
  final SipService sip;
  final CallRecord call;

  const CallContactTab({super.key, required this.api, required this.sip, required this.call});

  @override
  State<CallContactTab> createState() => _CallContactTabState();
}

class _CallContactTabState extends State<CallContactTab> with AutomaticKeepAliveClientMixin {
  late Future<int?> _contactId;

  @override
  bool get wantKeepAlive => true;

  @override
  void initState() {
    super.initState();
    _contactId = _findContact();
  }

  Future<int?> _findContact() async {
    final linked = widget.call.partnerId ?? 0;
    return linked > 0 ? linked : widget.api.lookupContactId(widget.call.number);
  }

  void _retry() {
    final next = _findContact();
    setState(() {
      _contactId = next;
    });
  }

  Widget _message(String text) => Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(text, style: const TextStyle(color: AppColors.muted)),
            TextButton(onPressed: _retry, child: const Text('Try again')),
          ],
        ),
      );

  @override
  Widget build(BuildContext context) {
    super.build(context);
    return FutureBuilder<int?>(
      future: _contactId,
      builder: (context, snap) {
        if (snap.connectionState != ConnectionState.done) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snap.hasError) return _message('Could not look up this contact');
        final id = snap.data;
        if (id == null) return _message('No contact found for this number');
        return ContactDetailScreen(
          api: widget.api,
          sip: widget.sip,
          contact: ContactItem(id: id, name: widget.call.displayName, phone: widget.call.number),
          embedded: true,
        );
      },
    );
  }
}
