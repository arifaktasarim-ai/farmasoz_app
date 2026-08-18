'use client';

import { useEffect, useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import { api, ApiError } from '@/lib/api';
import type { JobTitle } from '@/types';

export default function JobTitlesPage() {
  const [titles, setTitles] = useState<JobTitle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newClassification, setNewClassification] = useState<'allowed' | 'restricted'>('allowed');
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<'all' | 'allowed' | 'restricted'>('all');

  function load() {
    setLoading(true);
    api
      .get<JobTitle[]>('/admin/job-titles')
      .then(setTitles)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Yüklenemedi.'))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSaving(true);
    try {
      await api.post('/admin/job-titles', { titleText: newTitle.trim(), classification: newClassification });
      setNewTitle('');
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Eklenemedi.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(id: string, isActive: boolean) {
    await api.patch(`/admin/job-titles/${id}`, { isActive: !isActive });
    load();
  }

  const filtered = titles.filter((t) => filter === 'all' || t.classification === filter);

  return (
    <AuthGuard>
      <h1 className="mb-2 text-2xl font-bold text-navy">Ünvan Listesi</h1>
      <p className="mb-6 text-sm text-gray-500">
        Kayıt sırasında ünvan sınıflandırma motoru bu listeyi kullanır. &quot;Restricted&quot;
        (yönetici) unvanı taşıyan başvurular otomatik olarak manuel incelemeye düşer.
      </p>

      {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}

      <form onSubmit={handleAdd} className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl bg-white p-4 shadow-sm">
        <div className="flex-1 min-w-[200px]">
          <label className="mb-1 block text-xs text-gray-500">Yeni unvan</label>
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="örn. Kalite Güvence Uzmanı"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-gray-500">Sınıflandırma</label>
          <select
            value={newClassification}
            onChange={(e) => setNewClassification(e.target.value as 'allowed' | 'restricted')}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="allowed">Kabul Edilebilir (allowed)</option>
            <option value="restricted">Yönetici (restricted)</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-navy px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          Ekle
        </button>
      </form>

      <div className="mb-3 flex gap-2">
        {(['all', 'allowed', 'restricted'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1.5 text-sm ${
              filter === f ? 'bg-navy text-white' : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {f === 'all' ? 'Tümü' : f === 'allowed' ? 'Kabul Edilebilir' : 'Yönetici'}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Unvan</th>
              <th className="px-4 py-3">Sınıflandırma</th>
              <th className="px-4 py-3">Durum</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-gray-400">
                  Yükleniyor...
                </td>
              </tr>
            ) : (
              filtered.map((t) => (
                <tr key={t.id} className="border-t border-gray-100">
                  <td className="px-4 py-3 text-gray-800">{t.titleText}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        t.classification === 'restricted'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {t.classification}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{t.isActive ? 'Aktif' : 'Pasif'}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => toggleActive(t.id, t.isActive)}
                      className="text-sm text-turquoise hover:underline"
                    >
                      {t.isActive ? 'Pasif Yap' : 'Aktif Yap'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AuthGuard>
  );
}
