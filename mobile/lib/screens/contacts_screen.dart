import 'package:flutter/material.dart';
import 'package:flutter_contacts/flutter_contacts.dart' as fc;
import 'package:permission_handler/permission_handler.dart';
import '../models/models.dart';
import '../services/api_client.dart';
import '../services/sip_service.dart';
import '../theme.dart';
import 'call_screens.dart';
import 'contact_detail_screen.dart';

class ContactsScreen extends StatefulWidget {
  final ApiClient api;
  final SipService sip;

  const ContactsScreen({super.key, required this.api, required this.sip});

  @override
  State<ContactsScreen> createState() => _ContactsScreenState();
}

class _ContactsScreenState extends State<ContactsScreen> {
  final _searchCtrl = TextEditingController();
  List<ContactItem> _contacts = [];
  List<ContactItem> _phoneContacts = [];
  List<ContactItem> _favContacts = [];
  Set<String> _favKeys = {};
  String _source = 'all';
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final favItems = await widget.api.getFavouriteContacts();
      final list = await widget.api.fetchContacts(query: _searchCtrl.text);
      if (mounted) {
        setState(() {
          _favContacts = favItems;
          _favKeys = favItems.map((c) => c.favKey).toSet();
          _contacts = list;
          _loading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = e.toString().replaceFirst('Exception: ', '');
          _loading = false;
        });
      }
    }
  }

  Future<void> _toggleFav(ContactItem c) async {
    final key = c.favKey;
    setState(() {
      if (_favKeys.contains(key)) {
        _favKeys = {..._favKeys}..remove(key);
        _favContacts = _favContacts.where((x) => x.favKey != key).toList();
      } else {
        _favKeys = {..._favKeys, key};
        _favContacts = [..._favContacts, c];
      }
    });
    final next = await widget.api.toggleFavouriteContact(c);
    if (mounted) {
      setState(() {
        _favContacts = next;
        _favKeys = next.map((x) => x.favKey).toSet();
      });
    }
  }

  Future<void> _loadPhoneContacts() async {
    if (_phoneContacts.isNotEmpty) return;
    final status = await Permission.contacts.request();
    if (!status.isGranted) return;
    try {
      final device = await fc.FlutterContacts.getAll(
        properties: {fc.ContactProperty.phone, fc.ContactProperty.name},
      );
      if (!mounted) return;
      setState(() {
        _phoneContacts = device
            .where((c) => c.phones.isNotEmpty)
            .map((c) => ContactItem(
                  name: c.displayName ?? 'Unknown',
                  phone: c.phones.first.number,
                  source: 'phone',
                ))
            .toList();
      });
    } catch (_) {}
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final q = _searchCtrl.text.trim().toLowerCase();
    final base = _source == 'phone'
        ? _phoneContacts
        : (_source == 'fav' ? _favContacts : _contacts);
    final filtered = base.where((c) {
      if (q.isNotEmpty && !c.name.toLowerCase().contains(q) && !c.primaryNumber.contains(q)) {
        return false;
      }
      if (_source == 'fav' || _source == 'all' || _source == 'phone') return true;
      return c.source == _source;
    }).toList();

    const chips = [
      ('all', 'All'),
      ('fav', '★ Favourites'),
      ('odoo', 'Odoo'),
      ('phone', '📱 Phone'),
      ('gmail', '✉️ Gmail'),
    ];

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 8),
          child: TextField(
            controller: _searchCtrl,
            onChanged: (_) => _load(),
            decoration: InputDecoration(
              hintText: 'Search contacts by name or number…',
              prefixIcon: const Icon(Icons.search, size: 20),
              suffixIcon: _searchCtrl.text.isEmpty
                  ? null
                  : IconButton(
                      icon: const Icon(Icons.close, size: 18),
                      onPressed: () {
                        _searchCtrl.clear();
                        _load();
                      },
                    ),
              filled: true,
              fillColor: AppColors.card,
              contentPadding: const EdgeInsets.symmetric(vertical: 10),
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: const BorderSide(color: AppColors.border)),
            ),
          ),
        ),
        SizedBox(
          height: 40,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            itemCount: chips.length,
            separatorBuilder: (_, _) => const SizedBox(width: 8),
            itemBuilder: (_, i) {
              final (id, label) = chips[i];
              final on = _source == id;
              return ChoiceChip(
                label: Text(label),
                selected: on,
                selectedColor: AppColors.primary,
                labelStyle: TextStyle(color: on ? Colors.black : AppColors.text, fontSize: 13, fontWeight: FontWeight.w600),
                onSelected: (_) {
                  setState(() => _source = id);
                  if (id == 'phone') _loadPhoneContacts();
                },
              );
            },
          ),
        ),
        const SizedBox(height: 8),
        const Divider(height: 1, thickness: 1, color: Color(0xFF555555)),
        Expanded(
          child: _loading
              ? const Center(child: CircularProgressIndicator())
              : _error != null
                  ? Center(child: Text(_error!, style: const TextStyle(color: AppColors.red)))
                  : filtered.isEmpty
                      ? const Center(child: Text('No matching contacts', style: TextStyle(color: AppColors.muted)))
                      : ListView.separated(
                          padding: const EdgeInsets.only(bottom: 90),
                          itemCount: filtered.length,
                          separatorBuilder: (_, _) => const Divider(height: 1, thickness: 1, color: Color(0xFF555555)),
                          itemBuilder: (_, i) {
                            final c = filtered[i];
                            final isFav = _favKeys.contains(c.favKey);
                            return ListTile(
                              contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 2),
                              onTap: c.id == null
                                  ? null
                                  : () async {
                                      await Navigator.of(context).push(
                                        MaterialPageRoute(
                                          builder: (_) => ContactDetailScreen(api: widget.api, sip: widget.sip, contact: c),
                                        ),
                                      );
                                      _load();
                                    },
                              leading: IconButton(
                                icon: Icon(isFav ? Icons.star : Icons.star_border, color: isFav ? AppColors.amber : AppColors.muted, size: 24),
                                onPressed: () => _toggleFav(c),
                              ),
                              title: Text(c.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w600)),
                              subtitle: Text('${c.primaryNumber} • ${c.source}', style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                              trailing: c.primaryNumber.isEmpty
                                  ? null
                                  : IconButton(
                                      style: IconButton.styleFrom(
                                        backgroundColor: AppColors.green.withValues(alpha: 0.18),
                                        foregroundColor: AppColors.green,
                                      ),
                                      icon: const Icon(Icons.call, size: 20),
                                      onPressed: () {
                                        widget.sip.call(c.primaryNumber);
                                        Navigator.of(context).push(
                                          MaterialPageRoute(
                                            builder: (_) => ActiveCallScreen(
                                              api: widget.api,
                                              sip: widget.sip,
                                              remoteName: c.name,
                                              remoteNumber: c.primaryNumber,
                                            ),
                                          ),
                                        );
                                      },
                                    ),
                            );
                          },
                        ),
        ),
      ],
    );
  }
}
