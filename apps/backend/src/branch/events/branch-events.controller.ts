import { Controller, Get, Query, UseGuards, Req } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../../entities/event.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { BranchGuard } from '../../common/guards/branch.guard';

@Controller('branch/events')
@UseGuards(JwtAuthGuard, BranchGuard)
export class BranchEventsController {
  constructor(
    @InjectRepository(Event) private repo: Repository<Event>,
  ) {}

  @Get()
  findAll(@Req() req, @Query('limit') limit = '50') {
    return this.repo.find({
      where: { branch_id: req.user.branch_id },
      order: { triggered_at: 'DESC' },
      take: +limit,
    });
  }
}
