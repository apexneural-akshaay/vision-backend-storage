import { Controller, Get, Patch, Post, Param, UseGuards, Req } from '@nestjs/common';
import { PlatformBranchesService } from './platform-branches.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PlatformGuard } from '../../common/guards/platform.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('platform/branches')
@UseGuards(JwtAuthGuard, PlatformGuard)
export class PlatformBranchesController {
  constructor(private service: PlatformBranchesService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get('pending')
  findPending() {
    return this.service.findPending();
  }

  @Patch(':id/approve')
  @Roles('super_admin')
  approve(@Param('id') id: string, @Req() req) {
    return this.service.approve(id, req.user.user_id);
  }

  @Patch(':id/reject')
  @Roles('super_admin')
  reject(@Param('id') id: string) {
    return this.service.reject(id);
  }

  @Post(':id/mac-token')
  @Roles('super_admin')
  generateMacToken(@Param('id') id: string) {
    return this.service.generateMacToken(id);
  }
}
