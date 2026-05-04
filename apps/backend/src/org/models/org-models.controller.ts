import { Controller, Get, Post, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IsString, IsOptional, IsNumber } from 'class-validator';
import { Model } from '../../entities/model.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OrgGuard } from '../../common/guards/org.guard';
import { Roles } from '../../common/decorators/roles.decorator';

class CreateOrgModelDto {
  @IsString() name: string;
  @IsString() version: string;
  @IsString() model_s3_path: string;
  @IsString() inference_s3_path: string;
  @IsOptional() @IsString() framework?: string;
  @IsOptional() @IsNumber() accuracy?: number;
}

@Controller('org/models')
@UseGuards(JwtAuthGuard, OrgGuard)
export class OrgModelsController {
  constructor(
    @InjectRepository(Model) private repo: Repository<Model>,
  ) {}

  @Get()
  findAll(@Req() req) {
    return this.repo.find({
      where: [
        { visibility: 'platform', is_deleted: false },
        { visibility: 'org', org_id: req.user.org_id, is_deleted: false },
      ],
    });
  }

  @Post()
  @Roles('org_admin')
  create(@Body() dto: CreateOrgModelDto, @Req() req) {
    const model = this.repo.create({ ...dto, visibility: 'org', org_id: req.user.org_id });
    return this.repo.save(model);
  }

  @Delete(':id')
  @Roles('org_admin')
  async remove(@Param('id') id: string, @Req() req) {
    const model = await this.repo.findOne({ where: { id, org_id: req.user.org_id } });
    if (!model) throw new Error('Not found');
    model.is_deleted = true;
    return this.repo.save(model);
  }
}
