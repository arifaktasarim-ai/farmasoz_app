import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';

import { AdminService } from './admin.service';
import { RejectVerificationDto, RequestInfoDto } from './dto/review-verification.dto';
import { CreateJobTitleDto, UpdateJobTitleDto, AddCompanyDomainDto } from './dto/job-title.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AdminGuard } from '../common/guards/admin.guard';
import { CurrentUser, CurrentUserPayload } from '../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboard();
  }

  @Get('verifications')
  getQueue(@Query('status') status?: string) {
    return this.adminService.getVerificationQueue(status);
  }

  @Get('verifications/:id')
  getDetail(@Param('id') id: string) {
    return this.adminService.getVerificationDetail(id);
  }

  @Post('verifications/:id/approve')
  async approve(@CurrentUser() admin: CurrentUserPayload, @Param('id') id: string) {
    await this.adminService.approve(admin.userId, id);
    return { message: 'Üyelik onaylandı.' };
  }

  @Post('verifications/:id/reject')
  async reject(
    @CurrentUser() admin: CurrentUserPayload,
    @Param('id') id: string,
    @Body() dto: RejectVerificationDto,
  ) {
    await this.adminService.reject(admin.userId, id, dto.reason);
    return { message: 'Üyelik reddedildi.' };
  }

  @Post('verifications/:id/request-info')
  async requestInfo(
    @CurrentUser() admin: CurrentUserPayload,
    @Param('id') id: string,
    @Body() dto: RequestInfoDto,
  ) {
    await this.adminService.requestInfo(admin.userId, id, dto.message);
    return { message: 'Bilgi talebi gönderildi.' };
  }

  // ---------------- Ünvan listesi ----------------

  @Get('job-titles')
  getJobTitles() {
    return this.adminService.getJobTitles();
  }

  @Post('job-titles')
  createJobTitle(@Body() dto: CreateJobTitleDto) {
    return this.adminService.createJobTitle(dto.titleText, dto.classification, dto.language);
  }

  @Patch('job-titles/:id')
  updateJobTitle(@Param('id') id: string, @Body() dto: UpdateJobTitleDto) {
    return this.adminService.updateJobTitle(id, dto.isActive);
  }

  // ---------------- Firmalar ----------------

  @Get('companies')
  getCompanies() {
    return this.adminService.getCompanies();
  }

  @Post('companies/:id/domains')
  addCompanyDomain(@Param('id') companyId: string, @Body() dto: AddCompanyDomainDto) {
    return this.adminService.addCompanyDomain(companyId, dto.domain);
  }

  // ---------------- Şikayetler ----------------

  @Get('reports')
  getReports(@Query('status') status?: string) {
    return this.adminService.getReports(status);
  }

  @Patch('reports/:id')
  resolveReport(@Param('id') id: string, @Body() body: { status: 'reviewed' | 'dismissed' }) {
    return this.adminService.resolveReport(id, body.status);
  }
}
