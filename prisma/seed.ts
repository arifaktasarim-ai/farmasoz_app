import { PrismaClient } from '@prisma/client';
import {
  ALLOWED_TITLE_KEYWORDS,
  RESTRICTED_TITLE_KEYWORDS,
} from '../src/verification/title-classifier/title-keywords';

const prisma = new PrismaClient();

async function seedList(titles: string[], classification: 'allowed' | 'restricted') {
  for (const title of titles) {
    const exists = await prisma.jobTitle.findFirst({ where: { titleText: title } });
    if (!exists) {
      await prisma.jobTitle.create({
        data: { titleText: title, language: 'tr', classification },
      });
    }
  }
}

async function main() {
  console.log('job_titles tablosu seed ediliyor...');
  await seedList(RESTRICTED_TITLE_KEYWORDS, 'restricted');
  await seedList(ALLOWED_TITLE_KEYWORDS, 'allowed');
  console.log('Seed tamamlandı.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
