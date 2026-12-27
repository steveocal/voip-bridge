import 'dart:async';
import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_client.dart';
import '../services/sip_service.dart';
import '../theme.dart';
import 'call_screens.dart';

class ContactDetailScreen extends StatefulWidget {
  final ApiClient api;
  final SipService sip;
  final ContactItem contact;

  /// Just the tabs and their content, with no app bar, for use inside another
  /// screen (a call's Contact tab).
  final bool embedded;

  const ContactDetailScreen({
    super.key,
    required this.api,
    required this.sip,
    required this.contact,
    this.embedded = false,
  });

  @override
  State<ContactDetailScreen> createState() => _ContactDetailScreenState();
}

class _ContactDetailScreenState extends State<ContactDetailScreen> with SingleTickerProviderStateMixin, AutomaticKeepAliveClientMixin {
  // Inside a call, switching tabs must not reload or drop a pending rename.
  @override
  bool get wantKeepAlive => widget.embedded;

  late TabController _tabs;
  late TextEditingController _nameCtrl;
  ContactDetail? _detail;
  List<QuotationItem> _quotes = [];
  List<EmailMessage> _emails = [];
  List<CallRecord> _calls = [];
  bool _isFav = false;
  bool _loadingTabs = true;
  bool _loadFailed = false;
  String _saveStatus = '';
  Timer? _debounce;

  @override
  void initState() {
    super.initState();
    _tabs = TabController(length: 4, vsync: this);
    _nameCtrl = TextEditingController(text: widget.contact.name);
    _load();
  }

  Future<void> _load() async {
    if (widget.contact.id == null) {
      setState(() => _loadingTabs = false);
      return;
    }
    final id = widget.contact.id!;
    try {
      final favs = await widget.api.getFavouriteKeys();
      if (mounted) setState(() => _isFav = favs.contains(widget.contact.favKey));

      final d = await widget.api.fetchContactDetail(id);
      if (mounted) {
        setState(() {
          _detail = d;
          _calls = d.calls;
          if (d.name.isNotEmpty) _nameCtrl.text = d.name;
        });
      }

      final (q, m) = await (
        widget.api.fetchQuotations(id).catchError((_) => <QuotationItem>[]),
        widget.api.fetchContactMessages(id).catchError((_) => <EmailMessage>[]),
      ).wait;
      if (mounted) {
        setState(() {
          _quotes = q;
          _emails = m;
          _loadingTabs = false;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _loadingTabs = false;
          _loadFailed = true;
        });
      }
    }
  }

  void _retry() {
    setState(() {
      _loadingTabs = true;
      _loadFailed = false;
    });
    _load();
  }

  Future<void> _toggleFav() async {
    final favs = await widget.api.toggleFavouriteContact(widget.contact);
    if (mounted) setState(() => _isFav = favs.any((c) => c.favKey == widget.contact.favKey));
  }

  void _openQuoteDetail(QuotationItem q) {
    showModalBottomSheet(
      context: context,
      backgroundColor: AppColors.card,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (_) => Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(q.name, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                Text('£${q.amountTotal.toStringAsFixed(2)}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.green)),
              ],
            ),
            const SizedBox(height: 6),
            Text('Status: ${q.state} • ${q.dateOrder}', style: const TextStyle(fontSize: 13, color: AppColors.muted)),
            const Divider(height: 24, color: Color(0xFF555555)),
            Text(q.itemsSummary.isNotEmpty ? q.itemsSummary : 'No item summary available.', style: const TextStyle(fontSize: 14, height: 1.5)),
            const SizedBox(height: 16),
          ],
        ),
      ),
    );
  }

  void _openEmailDetail(EmailMessage m) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AppColors.card,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (_) => DraggableScrollableSheet(
        expand: false,
        initialChildSize: 0.7,
        maxChildSize: 0.92,
        builder: (_, ctrl) => ListView(
          controller: ctrl,
          padding: const EdgeInsets.all(20),
          children: [
            Text(m.subject, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
            const SizedBox(height: 6),
            Text('From: ${m.from}', style: const TextStyle(fontSize: 13, color: AppColors.primary)),
            if (m.date.isNotEmpty) Text(m.date, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
            const Divider(height: 24, color: Color(0xFF555555)),
            Text(m.body.isNotEmpty ? m.body : m.snippet, style: const TextStyle(fontSize: 14, height: 1.55)),
          ],
        ),
      ),
    );
  }

  void _onNameChanged(String val) {
    if (widget.contact.id == null || val.trim().isEmpty) return;
    setState(() => _saveStatus = 'Saving…');
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 600), () async {
      try {
        await widget.api.renameContact(widget.contact.id!, val);
        if (mounted) setState(() => _saveStatus = '✓ Saved to Odoo');
      } catch (_) {
        if (mounted) setState(() => _saveStatus = 'Save failed');
      }
    });
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _tabs.dispose();
    _nameCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    super.build(context);
    final phone = _detail?.mobile.isNotEmpty == true
        ? _detail!.mobile
        : (_detail?.phone.isNotEmpty == true ? _detail!.phone : widget.contact.primaryNumber);

    final tabBar = TabBar(
      isScrollable: true,
      tabAlignment: TabAlignment.start,
      labelPadding: const EdgeInsets.symmetric(horizontal: 12),
      controller: _tabs,
      indicatorColor: AppColors.primary,
      labelColor: AppColors.primary,
      unselectedLabelColor: AppColors.muted,
      tabs: [
        const Tab(text: 'Details'),
        Tab(text: _loadingTabs ? 'Sales' : 'Sales (${_quotes.length})'),
        Tab(text: _loadingTabs ? 'Emails' : 'Emails (${_emails.length})'),
        Tab(text: _loadingTabs ? 'Calls' : 'Calls (${_calls.length})'),
      ],
    );
    final tabViews = TabBarView(
      controller: _tabs,
      children: [
        ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Contact Name (tap to edit)', style: TextStyle(fontSize: 13, color: AppColors.muted)),
                if (_saveStatus.isNotEmpty)
                  Text(_saveStatus, style: const TextStyle(fontSize: 13, color: AppColors.green)),
              ],
            ),
            const SizedBox(height: 8),
            TextField(
              controller: _nameCtrl,
              onChanged: _onNameChanged,
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
              decoration: InputDecoration(
                filled: true,
                fillColor: AppColors.card,
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(color: AppColors.card, borderRadius: BorderRadius.circular(12)),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Sales Total', style: TextStyle(color: AppColors.muted, fontSize: 13)),
                        const SizedBox(height: 4),
                        Text('£${(_detail?.salesTotal ?? 0).toStringAsFixed(0)}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.green)),
                        Text('${_detail?.salesCount ?? 0} orders', style: const TextStyle(color: AppColors.muted, fontSize: 13)),
                      ],
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(color: AppColors.card, borderRadius: BorderRadius.circular(12)),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Invoiced / Emails', style: TextStyle(color: AppColors.muted, fontSize: 13)),
                        const SizedBox(height: 4),
                        Text('£${(_detail?.invoicedTotal ?? 0).toStringAsFixed(0)}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.primary)),
                        Text('${_emails.length} emails', style: const TextStyle(color: AppColors.muted, fontSize: 13)),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            ListTile(contentPadding: EdgeInsets.zero, title: const Text('Phone'), trailing: Text(phone.isEmpty ? '—' : phone)),
            const Divider(height: 1, thickness: 0.6, color: Color(0xFF3A3A3A)),
            ListTile(contentPadding: EdgeInsets.zero, title: const Text('Email'), trailing: Text(_detail?.email.isNotEmpty == true ? _detail!.email : widget.contact.email)),
            if (_detail?.address.isNotEmpty == true) ...[
              const Divider(height: 1, thickness: 0.6, color: Color(0xFF3A3A3A)),
              ListTile(contentPadding: EdgeInsets.zero, title: const Text('Address'), subtitle: Text(_detail!.address)),
            ],
          ],
        ),
        // Sales tab
        _loadingTabs
            ? const Center(child: CircularProgressIndicator())
            : _quotes.isEmpty
                ? const Center(child: Text('No sales or quotations found', style: TextStyle(color: AppColors.muted)))
                : ListView.separated(
                    itemCount: _quotes.length,
                    separatorBuilder: (_, _) => const Divider(height: 1, thickness: 1, color: Color(0xFF555555)),
                    itemBuilder: (_, i) {
                      final q = _quotes[i];
                      return ListTile(
                        onTap: () => _openQuoteDetail(q),
                        title: Text('${q.name} • ${q.state}', style: const TextStyle(fontWeight: FontWeight.w600)),
                        subtitle: Text(
                          q.itemsSummary.isNotEmpty ? q.itemsSummary : q.dateOrder,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(fontSize: 13, color: AppColors.muted),
                        ),
                        trailing: Text('£${q.amountTotal.toStringAsFixed(2)}', style: const TextStyle(color: AppColors.green, fontWeight: FontWeight.bold)),
                      );
                    },
                  ),
        // Emails tab
        _loadingTabs
            ? const Center(child: CircularProgressIndicator())
            : _emails.isEmpty
                ? const Center(child: Text('No emails for this contact', style: TextStyle(color: AppColors.muted)))
                : ListView.separated(
                    itemCount: _emails.length,
                    separatorBuilder: (_, _) => const Divider(height: 1, thickness: 1, color: Color(0xFF555555)),
                    itemBuilder: (_, i) {
                      final m = _emails[i];
                      return ListTile(
                        onTap: () => _openEmailDetail(m),
                        title: Text(m.subject, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
                        subtitle: Text('${m.from} • ${m.snippet}', maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                      );
                    },
                  ),
        // Calls tab
        _loadingTabs
            ? const Center(child: CircularProgressIndicator())
            : _calls.isEmpty
                ? const Center(child: Text('No calls for this contact', style: TextStyle(color: AppColors.muted)))
                : ListView.separated(
                    itemCount: _calls.length,
                    separatorBuilder: (_, _) => const Divider(height: 1, thickness: 1, color: Color(0xFF555555)),
                    itemBuilder: (_, i) {
                      final c = _calls[i];
                      return ListTile(
                        leading: Icon(
                          c.isMissed ? Icons.call_missed : (c.direction == 'out' ? Icons.call_made : Icons.call_received),
                          color: c.isMissed ? AppColors.red : (c.direction == 'out' ? AppColors.primary : AppColors.green),
                        ),
                        title: Text(c.displayName),
                        subtitle: Text('${c.durationSec}s', style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                      );
                    },
                  ),
      ],
    );
    final content = _loadFailed
        ? Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Text('Could not load this contact', style: TextStyle(color: AppColors.muted)),
                TextButton(onPressed: _retry, child: const Text('Try again')),
              ],
            ),
          )
        : tabViews;

    if (widget.embedded) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [tabBar, Expanded(child: content)],
      );
    }

    return Scaffold(
      appBar: AppBar(
        backgroundColor: AppColors.bg,
        title: Text(_nameCtrl.text, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        actions: [
          if (widget.contact.id != null)
            IconButton(
              icon: Icon(_isFav ? Icons.star : Icons.star_border, color: _isFav ? AppColors.amber : AppColors.muted),
              onPressed: _toggleFav,
            ),
          if (phone.isNotEmpty)
            IconButton(
              icon: const Icon(Icons.call, color: AppColors.green),
              onPressed: () {
                widget.sip.call(phone);
                Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => ActiveCallScreen(api: widget.api, sip: widget.sip, remoteName: _nameCtrl.text, remoteNumber: phone),
                  ),
                );
              },
            ),
        ],
        bottom: tabBar,
      ),
      body: content,
    );
  }
}
