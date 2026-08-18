import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user) {
      throw new NotFoundException('Kullanıcı bulunamadı.');
    }

    return {
      id: user.id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      status: user.status,
      showCompany: user.showCompany,
      displayName: user.profile?.displayName ?? null,
      avatarUrl: user.profile?.avatarUrl ?? null,
      departmentCategory: user.profile?.departmentCategory ?? null,
      positionCategory: user.profile?.positionCategory ?? null,
      city: user.profile?.city ?? null,
      yearsExperience: user.profile?.yearsExperience ?? null,
    };
  }

  async updateMe(
    userId: string,
    data: {
      displayName: string;
      avatarUrl?: string;
      departmentCategory: string;
      positionCategory: string;
      city?: string;
      yearsExperience?: number;
      showCompany: boolean;
    },
  ) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { showCompany: data.showCompany },
    });

    await this.prisma.userProfile.upsert({
      where: { userId },
      update: {
        displayName: data.displayName,
        avatarUrl: data.avatarUrl,
        departmentCategory: data.departmentCategory,
        positionCategory: data.positionCategory,
        city: data.city,
        yearsExperience: data.yearsExperience,
      },
      create: {
        userId,
        displayName: data.displayName,
        avatarUrl: data.avatarUrl,
        departmentCategory: data.departmentCategory,
        positionCategory: data.positionCategory,
        city: data.city,
        yearsExperience: data.yearsExperience,
      },
    });

    return this.getMe(userId);
  }

  /// Başka bir kullanıcının GENEL profili — gizlilik kuralı gereği (madde 22)
  /// e-posta, telefon, firma gibi hassas alanlar burada asla yer almaz.
  async getPublicProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user || !user.profile) {
      throw new NotFoundException('Kullanıcı bulunamadı.');
    }

    return {
      id: user.id,
      displayName: user.profile.displayName,
      avatarUrl: user.profile.avatarUrl,
      departmentCategory: user.profile.departmentCategory,
      positionCategory: user.profile.positionCategory,
      city: user.profile.city,
      yearsExperience: user.profile.yearsExperience,
      isVerified: user.status === 'approved',
    };
  }
}
