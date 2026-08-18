'use client';

import { useEffect, useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import { api } from '@/lib/api';
import type { DashboardStats } from '@/types';

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="text-sm text-gray-500">{label}</div>
      <div className={`mt-2 text-3xl font-bold ${color}`}>{value}</div>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<DashboardStats>('/admin/dashboard')
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AuthGuard>
      <h1 className="mb-6 text-2xl font-bold text-navy">Dashboard</h1>

      {loading ? (
        <div className="text-gray-400">Yükleniyor...</div>
      ) : stats ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          <StatCard label="Toplam Kullanıcı" value={stats.totalUsers} color="text-navy" />
          <StatCard label="Onaylanmış" value={stats.approvedUsers} color="text-green-600" />
          <StatCard label="Beklemede" value={stats.pendingUsers} color="text-amber-600" />
          <StatCard label="Reddedilmiş" value={stats.rejectedUsers} color="text-red-600" />
          <StatCard
            label="Manuel İnceleme Bekleyen"
            value={stats.pendingManualReview}
            color="text-purple-600"
          />
        </div>
      ) : (
        <div className="text-red-500">Veriler yüklenemedi.</div>
      )}

      {stats && stats.pendingManualReview > 0 && (
        <div className="mt-6 rounded-xl border border-purple-200 bg-purple-50 p-4 text-sm text-purple-800">
          <strong>{stats.pendingManualReview}</strong> başvuru manuel incelemenizi bekliyor.{' '}
          <a href="/verifications?status=admin_review" className="underline">
            Üyelik İncelemeleri
          </a>{' '}
          sayfasından kontrol edebilirsiniz.
        </div>
      )}
    </AuthGuard>
  );
}
