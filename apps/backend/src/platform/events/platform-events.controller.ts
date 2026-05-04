import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../../entities/event.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PlatformGuard } from '../../common/guards/platform.guard';

@Controller('platform/events')
@UseGuards(JwtAuthGuard, PlatformGuard)
export class PlatformEventsController {
  constructor(
    @InjectRepository(Event) private repo: Repository<Event>,
  ) {}

  @Get()
  findAll(
    @Query('org_id') orgId?: string,
    @Query('branch_id') branchId?: string,
    @Query('limit') limit = '50',
  ) {
    const qb = this.repo.createQueryBuilder('e').orderBy('e.triggered_at', 'DESC').take(+limit);
    if (orgId) qb.andWhere('e.org_id = :orgId', { orgId });
    if (branchId) qb.andWhere('e.branch_id = :branchId', { branchId });
    return qb.getMany();
  }
}
