import { IsIn, IsNotEmpty } from 'class-validator';

const CATEGORIES = [
  'uretim', 'kaliteQc', 'qa', 'arge', 'ruhsatlandirma', 'farmakovijilans',
  'medikal', 'satis', 'pazarlama', 'depoLojistik', 'ik', 'kariyer',
  'maasYanHaklar', 'sektorHaberleri', 'mevzuat', 'diger',
];

export class CreatePostDto {
  @IsNotEmpty({ message: 'Gönderi içeriği boş olamaz.' })
  content: string;

  @IsIn(CATEGORIES, { message: 'Geçerli bir kategori seçin.' })
  category: string;
}
