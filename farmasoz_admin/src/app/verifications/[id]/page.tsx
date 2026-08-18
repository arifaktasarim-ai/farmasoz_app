'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AuthGuard from '@/components/AuthGuard';
import StageBadge from '@/components/StageBadge';
import { api, ApiError, fetchPrivateImage } from '@/lib/api';
import type { VerificationDetail } from '@/types';

const PEER_RESPONSE_LABELS: Record<string, { label: string; color: string }> = {
  yes: { label: 'Evet', color: 'text-green-600' },
  no: { label: 'Hayır', color: 'text-red-600' },
  dont_know: { label: 'Tanımıyorum', color: 'text-gray-500' },
  pending: { label: 'Bekliyor', color: 'text-amber-600' },
};

export default function VerificationDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [detail, setDetail] = useState<VerificationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [cardImageUrl, setCardImageUrl] = useState<string | null>(null);
  const [selfieImageUrl, setSelfieImageUrl] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get<VerificationDetail>(`/admin/verifications/${params.id}`);
      setDetail(data);

      const cardDoc = data.documents[data.documents.length - 1];
      if (cardDoc) {
        fetchPrivateImage(cardDoc.storageKey).then(setCardImageUrl).catch(() => undefined);
      }
      if (data.selfiePhotoKey) {
        fetchPrivateImage(data.selfiePhotoKey).then(setSelfieImageUrl).catch(() => undefined);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleApprove() {
    setActionLoading(true);
    try {
      await api.post(`/admin/verifications/${params.id}/approve`);
      router.push('/verifications');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'İşlem başarısız.');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReject() {
    setActionLoading(true);
    try {
      await api.post(`/admin/verifications/${params.id}/reject`, { reason: rejectReason });
      router.push('/verifications');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'İşlem başarısız.');
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <AuthGuard>
        <div className="text-gray-400">Yükleniyor...</div>
      </AuthGuard>
    );
  }

  if (!detail) {
    return (
      <AuthGuard>
        <div className="text-red-500">{error ?? 'Kayıt bulunamadı.'}</div>
      </AuthGuard>
    );
  }

  const canDecide = !['approved', 'rejected'].includes(detail.verificationStage);

  return (
    <AuthGuard>
      <button onClick={() => router.push('/verifications')} className="mb-4 text-sm text-gray-500 hover:underline">
        ← Listeye dön
      </button>

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-navy">{detail.fullNameOcr ?? 'İsimsiz Başvuru'}</h1>
        <StageBadge stage={detail.verificationStage} />
      </div>

      {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Sol: bilgiler */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-sm font-semibold uppercase text-gray-400">Kart Bilgileri (OCR)</h2>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-gray-400">Ad Soyad</dt>
                <dd className="font-medium text-gray-800">{detail.fullNameOcr ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-gray-400">E-posta</dt>
                <dd className="font-medium text-gray-800">{detail.emailOcr ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Pozisyon</dt>
                <dd className="font-medium text-gray-800">{detail.positionTitleOcr ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Ünvan Sınıflandırması</dt>
                <dd className="font-medium text-gray-800">{detail.positionClassification ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Firma</dt>
                <dd className="font-medium text-gray-800">{detail.company?.name ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Kullanıcı Hesap Durumu</dt>
                <dd className="font-medium text-gray-800">{detail.user.status}</dd>
              </div>
            </dl>
            {detail.rejectionReason && (
              <div className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                Not: {detail.rejectionReason}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-sm font-semibold uppercase text-gray-400">
              Çalışan (Peer) Doğrulama Sonuçları
            </h2>
            {detail.peerRequests.length === 0 ? (
              <p className="text-sm text-gray-400">
                Bu başvuru için peer doğrulama süreci başlatılmadı (firma yeterli sayıda
                doğrulanmış çalışana sahip değildi).
              </p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-gray-400">
                  <tr>
                    <th className="py-1">Doğrulayıcı</th>
                    <th className="py-1">Yanıt</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.peerRequests.map((p) => (
                    <tr key={p.id} className="border-t border-gray-100">
                      <td className="py-2 text-gray-700">{p.verifier.email}</td>
                      <td className={`py-2 font-medium ${PEER_RESPONSE_LABELS[p.response].color}`}>
                        {PEER_RESPONSE_LABELS[p.response].label}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Sağ: görseller + aksiyonlar */}
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold uppercase text-gray-400">Personel Kartı</h2>
            {cardImageUrl ? (
              <img src={cardImageUrl} alt="Personel kartı" className="w-full rounded-lg border" />
            ) : (
              <div className="flex h-40 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                Görsel yok
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold uppercase text-gray-400">
              Doğrulama Fotoğrafı (Selfie)
            </h2>
            {selfieImageUrl ? (
              <img src={selfieImageUrl} alt="Selfie" className="w-full rounded-lg border" />
            ) : (
              <div className="flex h-40 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                Görsel yok
              </div>
            )}
          </div>

          {canDecide && (
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-sm font-semibold uppercase text-gray-400">Karar</h2>
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleApprove}
                  disabled={actionLoading}
                  className="rounded-lg bg-green-600 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60"
                >
                  Onayla
                </button>

                {!showRejectForm ? (
                  <button
                    onClick={() => setShowRejectForm(true)}
                    disabled={actionLoading}
                    className="rounded-lg border border-red-300 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Reddet
                  </button>
                ) : (
                  <div className="flex flex-col gap-2 rounded-lg border border-red-200 p-3">
                    <textarea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Red nedeni (kullanıcıya gösterilecek)"
                      className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      rows={3}
                    />
                    <button
                      onClick={handleReject}
                      disabled={actionLoading}
                      className="rounded-lg bg-red-600 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
                    >
                      Reddi Onayla
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
