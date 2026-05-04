import { Controller, Get, Post, Patch, Body, Param, UseGuards, Req } from '@nestjs/common';
import { PlatformUsersService, CreatePlatformUserDto } from './platform-users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PlatformGuard } from '../../common/guards/platform.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('platform/users')
@UseGuards(JwtAuthGuard, PlatformGuard)
@Roles('super_admin')
export class PlatformUsersController {
  constructor(private service: PlatformUsersService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post()
  create(@Body() dto: CreatePlatformUserDto, @Req() req) {
    return this.service.create(dto, req.user.user_id);
  }

  @Patch(':id/disable')
  disable(@Param('id') id: string) {
    return this.service.disable(id);
  }

  @Patch(':id/enable')
  enable(@Param('id') id: string) {
    return this.service.enable(id);
  }
}
