import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_client.dart';
import '../../../providers/auth_provider.dart';
import '../../../providers/profile_provider.dart';
import '../../widgets/common_widgets.dart';
import '../home/home_shell.dart';

const _departments = [
  'Üretim', 'Kalite / QC', 'QA', 'Ar-Ge', 'Ruhsatlandırma', 'Farmakovijilans',
  'Medikal', 'Satış', 'Pazarlama', 'Depo / Lojistik', 'İnsan Kaynakları', 'Diğer',
];

const _positionCategories = [
  'Analist', 'Uzman', 'Teknisyen', 'Mühendis', 'Operatör', 'Laborant', 'Diğer',
];

class CreateProfileScreen extends ConsumerStatefulWidget {
  const CreateProfileScreen({super.key});

  @override
  ConsumerState<CreateProfileScreen> createState() => _CreateProfileScreenState();
}

class _CreateProfileScreenState extends ConsumerState<CreateProfileScreen> {
  final _formKey = GlobalKey<FormState>();
  final _displayNameController = TextEditingController();
  final _cityController = TextEditingController();
  final _experienceController = TextEditingController();

  String _department = _departments.first;
  String _positionCategory = _positionCategories.first;
  bool _showCompany = false; // madde 6: varsayılan HAYIR
  bool _saving = false;
  String? _error;

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _saving = true;
      _error = null;
    });
    try {
      await ref.read(profileRepositoryProvider).updateProfile(
            displayName: _displayNameController.text.trim(),
            departmentCategory: _department,
            positionCategory: _positionCategory,
            city: _cityController.text.trim().isEmpty ? null : _cityController.text.trim(),
            yearsExperience: int.tryParse(_experienceController.text),
            showCompany: _showCompany,
          );
      await ref.read(authStateProvider.notifier).refreshCurrentUser();
      if (!mounted) return;
      Navigator.of(context).pushAndRemoveUntil(
        MaterialPageRoute(builder: (_) => const HomeShell()),
        (route) => false,
      );
    } catch (e) {
      setState(() => _error = friendlyErrorMessage(e));
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  void dispose() {
    _displayNameController.dispose();
    _cityController.dispose();
    _experienceController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Profilini Oluştur'), automaticallyImplyLeading: false),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(24),
          children: [
            const Text(
              'Gerçek adını kullanabilir ya da anonim bir kullanıcı adı '
              'seçebilirsin (örn. QC_Analist_428). Kurumsal e-posta, personel '
              'kartı ve şirket adı varsayılan olarak diğer kullanıcılara '
              'gösterilmez.',
              style: TextStyle(fontSize: 13, color: Colors.black54, height: 1.5),
            ),
            const SizedBox(height: 20),
            if (_error != null) ErrorBanner(message: _error!),
            TextFormField(
              controller: _displayNameController,
              decoration: const InputDecoration(labelText: 'Kullanıcı adı'),
              validator: (v) => (v == null || v.trim().isEmpty) ? 'Kullanıcı adı gerekli' : null,
            ),
            const SizedBox(height: 14),
            DropdownButtonFormField<String>(
              initialValue: _department,
              decoration: const InputDecoration(labelText: 'Departman/Alan'),
              items: _departments.map((d) => DropdownMenuItem(value: d, child: Text(d))).toList(),
              onChanged: (v) => setState(() => _department = v ?? _department),
            ),
            const SizedBox(height: 14),
            DropdownButtonFormField<String>(
              initialValue: _positionCategory,
              decoration: const InputDecoration(labelText: 'Pozisyon kategorisi'),
              items: _positionCategories
                  .map((p) => DropdownMenuItem(value: p, child: Text(p)))
                  .toList(),
              onChanged: (v) => setState(() => _positionCategory = v ?? _positionCategory),
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _cityController,
              decoration: const InputDecoration(labelText: 'Şehir (opsiyonel)'),
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _experienceController,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'Sektörde deneyim (yıl, opsiyonel)'),
            ),
            const SizedBox(height: 8),
            SwitchListTile(
              value: _showCompany,
              onChanged: (v) => setState(() => _showCompany = v),
              contentPadding: EdgeInsets.zero,
              title: const Text('Çalıştığım firma profilimde gösterilsin mi?'),
              subtitle: const Text('Varsayılan: Hayır', style: TextStyle(fontSize: 12)),
            ),
            const SizedBox(height: 20),
            PrimaryButton(label: 'Profili Tamamla', onPressed: _submit, loading: _saving),
          ],
        ),
      ),
    );
  }
}
