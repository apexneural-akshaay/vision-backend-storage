import { Controller, Get, Query, UseGuards, Req } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../../entities/event.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OrgGuard } from '../../common/guards/org.guard';

@Controller('org/events')
@UseGuards(JwtAuthGuard, OrgGuard)
export class OrgEventsController {
  constructor(
    @InjectRepository(Event) private repo: Repository<Event>,
  ) {}

  @Get()
  findAll(@Req() req, @Query('branch_id') branchId?: string, @Query('limit') limit = '50') {
    const qb = this.repo.createQueryBuilder('e')
      .where('e.org_id = :orgId', { orgId: req.user.org_id })
      .orderBy('e.triggered_at', 'DESC')
      .take(+limit);
    if (branchId) qb.andWhere('e.branch_id = :branchId', { branchId });
    return qb.getMany();
  }
}
