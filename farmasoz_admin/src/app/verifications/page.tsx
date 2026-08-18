'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import AuthGuard from '@/components/AuthGuard';
import StageBadge from '@/components/StageBadge';
import { api } from '@/lib/api';
import type { VerificationSummary } from '@/types';

const STAGE_FILTERS = [
  { value: '', label: 'Tümü' },
  { value: 'admin_review', label: 'Manuel İnceleme' },
  { value: 'peer_pending', label: 'Peer Doğrulama Bekliyor' },
  { value: 'approved', label: 'Onaylanmış' },
  { value: 'rejected', label: 'Reddedilmiş' },
];

function VerificationsList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeStatus = searchParams.get('status') ?? '';

  const [items, setItems] = useState<VerificationSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const query = activeStatus ? `?status=${activeStatus}` : '';
    api
      .get<VerificationSummary[]>(`/admin/verifications${query}`)
      .then(setItems)
      .finally(() => setLoading(false));
  }, [activeStatus]);

  return (
    <AuthGuard>
      <h1 className="mb-6 text-2xl font-bold text-navy">Üyelik İncelemeleri</h1>

      <div className="mb-4 flex gap-2">
        {STAGE_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => router.push(f.value ? `/verifications?status=${f.value}` : '/verifications')}
            className={`rounded-full px-3 py-1.5 text-sm ${
              activeStatus === f.value
                ? 'bg-navy text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Ad Soyad</th>
              <th className="px-4 py-3">E-posta</th>
              <th className="px-4 py-3">Pozisyon</th>
              <th className="px-4 py-3">Firma</th>
              <th className="px-4 py-3">Durum</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Yükleniyor...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Kayıt bulunamadı.
                </td>
              </tr>
            ) : (
              items.map((v) => (
                <tr key={v.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{v.fullNameOcr ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-500">{v.emailOcr ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-500">{v.positionTitleOcr ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-500">{v.company?.name ?? '—'}</td>
                  <td className="px-4 py-3">
                    <StageBadge stage={v.verificationStage} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/verifications/${v.id}`}
                      className="text-sm font-medium text-turquoise hover:underline"
                    >
                      İncele
                    </Link>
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

export default function VerificationsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-gray-400">Yükleniyor...</div>}>
      <VerificationsList />
    </Suspense>
  );
}
