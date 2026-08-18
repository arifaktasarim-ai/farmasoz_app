'use client';

import { useEffect, useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import { api } from '@/lib/api';
import type { Report } from '@/types';

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    api
      .get<Report[]>('/admin/reports?status=pending')
      .then(setReports)
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function resolve(id: string, status: 'reviewed' | 'dismissed') {
    await api.patch(`/admin/reports/${id}`, { status });
    load();
  }

  return (
    <AuthGuard>
      <h1 className="mb-6 text-2xl font-bold text-navy">Şikayetler (Bekleyen)</h1>

      <div className="flex flex-col gap-3">
        {loading ? (
          <div className="text-gray-400">Yükleniyor...</div>
        ) : reports.length === 0 ? (
          <div className="rounded-2xl bg-white p-6 text-center text-gray-400 shadow-sm">
            Bekleyen şikayet yok.
          </div>
        ) : (
          reports.map((r) => (
            <div key={r.id} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                  {r.targetType === 'post' ? 'Gönderi' : 'Yorum'}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(r.createdAt).toLocaleString('tr-TR')}
                </span>
              </div>
              <p className="mb-1 text-sm text-gray-800">{r.reason}</p>
              <p className="mb-3 text-xs text-gray-400">
                Şikayet eden: {r.reporter.email} · Hedef ID: {r.targetId}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => resolve(r.id, 'reviewed')}
                  className="rounded-lg bg-navy px-3 py-1.5 text-xs font-medium text-white"
                >
                  İncelendi Olarak İşaretle
                </button>
                <button
                  onClick={() => resolve(r.id, 'dismissed')}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600"
                >
                  Reddet (İşlem Gerekmiyor)
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </AuthGuard>
  );
}
