import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ALLOWED_TITLE_KEYWORDS, RESTRICTED_TITLE_KEYWORDS } from './title-keywords';

export type TitleClassificationResult = 'allowed' | 'restricted' | 'needs_review';

function normalize(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .trim();
}

/// Bir kelime listesindeki herhangi bir ifadenin, unvan metni içinde
/// KELİME SINIRINDA geçip geçmediğini kontrol eder. Böylece "Senior Quality
/// Specialist" içindeki "Specialist" ile "Senior Quality Manager" içindeki
/// "Manager" farklı sınıflandırılır (madde 3'teki örnek).
function containsAnyKeyword(normalizedTitle: string, keywords: string[]): string | null {
  for (const keyword of keywords) {
    const normalizedKeyword = normalize(keyword);
    const pattern = new RegExp(`\\b${escapeRegExp(normalizedKeyword)}\\b`, 'i');
    if (pattern.test(normalizedTitle)) {
      return keyword;
    }
  }
  return null;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class TitleClassifierService {
  constructor(private readonly prisma: PrismaService) {}

  async classify(rawTitle: string): Promise<TitleClassificationResult> {
    const normalizedTitle = normalize(rawTitle);

    // 1. Önce admin panelinden yönetilen job_titles tablosuna bak (madde 5/6:
    // liste genişletilebilir olmalı). Aktif kayıtlar arasında eşleşme ara.
    const dbTitles = await this.prisma.jobTitle.findMany({ where: { isActive: true } });
    const dbRestricted = dbTitles.filter((t) => t.classification === 'restricted');
    const dbAllowed = dbTitles.filter((t) => t.classification === 'allowed');

    if (containsAnyKeyword(normalizedTitle, dbRestricted.map((t) => t.titleText))) {
      return 'restricted';
    }

    // 2. Statik yönetici anahtar kelime listesi (madde 3).
    // ÖNCELİK: restricted her zaman allowed'dan önce kontrol edilir —
    // "Kalite Müdürü" içinde "Kalite" allowed listede geçse bile,
    // "Müdür" kelimesi bulununca restricted kazanır.
    if (containsAnyKeyword(normalizedTitle, RESTRICTED_TITLE_KEYWORDS)) {
      return 'restricted';
    }

    if (containsAnyKeyword(normalizedTitle, dbAllowed.map((t) => t.titleText))) {
      return 'allowed';
    }

    if (containsAnyKeyword(normalizedTitle, ALLOWED_TITLE_KEYWORDS)) {
      return 'allowed';
    }

    // 3. Hiçbir listede eşleşme yoksa, otomatik reddetmek yerine manuel
    // incelemeye düşür (madde 3: "üyelik otomatik olarak reddedilmemeli").
    return 'needs_review';
  }
}
