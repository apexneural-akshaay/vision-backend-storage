import {
  Injectable, CanActivate, ExecutionContext,
  ForbiddenException, UnauthorizedException, BadRequestException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { BranchUserRole } from '../../entities/branch-user-role.entity';
import { Branch } from '../../entities/branch.entity';

@Injectable()
export class BranchGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectRepository(BranchUserRole) private rolesRepo: Repository<BranchUserRole>,
    @InjectRepository(Branch) private branchRepo: Repository<Branch>,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const user = req.user;

    if (!user) throw new UnauthorizedException();
    if (user.user_type !== 'branch') throw new ForbiddenException('Branch access only');

    const activeBranchId =
      req.headers['x-active-branch'] || req.headers['X-Active-Branch'];
    if (!activeBranchId) {
      throw new BadRequestException('Missing X-Active-Branch header');
    }

    const assignment = await this.rolesRepo.findOne({
      where: { branch_user_id: user.user_id, branch_id: String(activeBranchId) },
    });
    if (!assignment) {
      throw new ForbiddenException('You are not assigned to this branch');
    }

    const branch = await this.branchRepo.findOne({
      where: { id: String(activeBranchId), org_id: user.org_id },
    });
    if (!branch) {
      throw new ForbiddenException('Branch not found in your org');
    }

    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (requiredRoles && requiredRoles.length > 0) {
      if (!requiredRoles.includes(assignment.role)) {
        throw new ForbiddenException(`Requires role: ${requiredRoles.join(' or ')}`);
      }
    }

    user.role = assignment.role;
    user.branch_id = assignment.branch_id;
    req.orgId = user.org_id;
    req.branchId = assignment.branch_id;
    return true;
  }
}
