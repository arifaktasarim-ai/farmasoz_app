/// Diziden rastgele n eleman seçer (Fisher-Yates shuffle tabanlı).
export function pickRandom<T>(items: T[], count: number): T[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

/// Madde 7'de tanımlanan maskeleme kuralı: e-posta kesinlikle açık gösterilmez.
/// Örn: arif.aktas@firma.com.tr -> a*****s@f*****a.com.tr
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***@***';

  const maskedLocal =
    local.length <= 2
      ? local[0] + '*'
      : local[0] + '*'.repeat(Math.max(local.length - 2, 1)) + local[local.length - 1];

  const domainParts = domain.split('.');
  const domainName = domainParts[0];
  const rest = domainParts.slice(1).join('.');
  const maskedDomainName =
    domainName.length <= 2
      ? domainName[0] + '*'
      : domainName[0] +
        '*'.repeat(Math.max(domainName.length - 2, 1)) +
        domainName[domainName.length - 1];

  return `${maskedLocal}@${maskedDomainName}${rest ? '.' + rest : ''}`;
}
