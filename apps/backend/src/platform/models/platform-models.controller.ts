import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { PlatformModelsService, CreateModelDto } from './platform-models.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PlatformGuard } from '../../common/guards/platform.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('platform/models')
@UseGuards(JwtAuthGuard, PlatformGuard)
export class PlatformModelsController {
  constructor(private service: PlatformModelsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post()
  @Roles('super_admin', 'admin')
  create(@Body() dto: CreateModelDto) {
    return this.service.create(dto);
  }

  @Delete(':id')
  @Roles('super_admin', 'admin')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
