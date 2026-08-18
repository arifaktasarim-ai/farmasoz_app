const STAGE_LABELS: Record<string, { label: string; color: string }> = {
  card_uploaded: { label: 'Kart Yüklendi', color: 'bg-gray-100 text-gray-700' },
  ocr_done: { label: 'OCR Tamamlandı', color: 'bg-gray-100 text-gray-700' },
  email_verified: { label: 'E-posta Doğrulandı', color: 'bg-blue-100 text-blue-700' },
  title_checked: { label: 'Ünvan Kontrol Edildi', color: 'bg-blue-100 text-blue-700' },
  peer_pending: { label: 'Peer Doğrulama Bekleniyor', color: 'bg-amber-100 text-amber-700' },
  peer_done: { label: 'Peer Doğrulama Tamamlandı', color: 'bg-amber-100 text-amber-700' },
  admin_review: { label: 'Manuel İnceleme', color: 'bg-purple-100 text-purple-700' },
  approved: { label: 'Onaylandı', color: 'bg-green-100 text-green-700' },
  rejected: { label: 'Reddedildi', color: 'bg-red-100 text-red-700' },
};

export default function StageBadge({ stage }: { stage: string }) {
  const info = STAGE_LABELS[stage] ?? { label: stage, color: 'bg-gray-100 text-gray-700' };
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${info.color}`}>
      {info.label}
    </span>
  );
}
