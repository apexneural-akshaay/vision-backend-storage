import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { PlatformUser } from '../entities/platform-user.entity';
import { OrgUser } from '../entities/org-user.entity';
import { BranchUser } from '../entities/branch-user.entity';
import { BranchUserRole } from '../entities/branch-user-role.entity';
import { Branch } from '../entities/branch.entity';

export class LoginDto {
  @IsEmail() email: string;
  @IsString() password: string;
}

export class ChangePasswordDto {
  @IsString() current_password: string;
  @IsString() @MinLength(8) new_password: string;
}

type AuthenticatedUser =
  | { kind: 'platform'; user: PlatformUser }
  | { kind: 'org'; user: OrgUser }
  | { kind: 'branch'; user: BranchUser };

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(PlatformUser) private platformRepo: Repository<PlatformUser>,
    @InjectRepository(OrgUser) private orgRepo: Repository<OrgUser>,
    @InjectRepository(BranchUser) private branchRepo: Repository<BranchUser>,
    @InjectRepository(BranchUserRole) private rolesRepo: Repository<BranchUserRole>,
    @InjectRepository(Branch) private branchEntityRepo: Repository<Branch>,
    private jwt: JwtService,
  ) {}

  private async findByEmail(email: string): Promise<AuthenticatedUser | null> {
    const platform = await this.platformRepo.findOne({ where: { email, is_active: true } });
    if (platform) return { kind: 'platform', user: platform };
    const org = await this.orgRepo.findOne({ where: { email, is_active: true } });
    if (org) return { kind: 'org', user: org };
    const branch = await this.branchRepo.findOne({ where: { email, is_active: true } });
    if (branch) return { kind: 'branch', user: branch };
    return null;
  }

  async login(dto: LoginDto) {
    const found = await this.findByEmail(dto.email);
    if (!found) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, found.user.password_hash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    if (found.kind === 'platform') {
      const u = found.user;
      const payload = { user_id: u.id, role: u.role, user_type: 'platform' as const };
      return {
        access_token: this.jwt.sign(payload),
        user_type: 'platform' as const,
        user: {
          id: u.id, name: u.name, email: u.email, role: u.role,
          must_change_password: u.must_change_password,
        },
      };
    }

    if (found.kind === 'org') {
      const u = found.user;
      const payload = { user_id: u.id, role: u.role, org_id: u.org_id, user_type: 'org' as const };
      return {
        access_token: this.jwt.sign(payload),
        user_type: 'org' as const,
        user: {
          id: u.id, name: u.name, email: u.email, role: u.role, org_id: u.org_id,
          must_change_password: u.must_change_password,
        },
      };
    }

    // branch
    const u = found.user;
    const assignments = await this.rolesRepo.find({ where: { branch_user_id: u.id } });
    if (assignments.length === 0) {
      throw new UnauthorizedException('No branch assignments — contact your org admin');
    }
    const branches = await this.branchEntityRepo.find({
      where: { id: In(assignments.map(a => a.branch_id)) },
    });
    const branchById = new Map(branches.map(b => [b.id, b]));
    const enriched = assignments.map(a => ({
      branch_id: a.branch_id,
      branch_name: branchById.get(a.branch_id)?.name ?? null,
      role: a.role,
    }));

    const payload = {
      user_id: u.id,
      org_id: u.org_id,
      user_type: 'branch' as const,
    };
    return {
      access_token: this.jwt.sign(payload),
      user_type: 'branch' as const,
      user: {
        id: u.id, name: u.name, email: u.email, org_id: u.org_id,
        must_change_password: u.must_change_password,
        assignments: enriched,
      },
    };
  }

  async changePassword(jwtUser: any, currentPassword: string, newPassword: string) {
    const repo: Repository<any> =
      jwtUser.user_type === 'platform' ? this.platformRepo
      : jwtUser.user_type === 'org' ? this.orgRepo
      : jwtUser.user_type === 'branch' ? this.branchRepo
      : null;
    if (!repo) throw new UnauthorizedException();

    const user = await repo.findOne({ where: { id: jwtUser.user_id } });
    if (!user) throw new NotFoundException();
    const valid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!valid) throw new UnauthorizedException('Current password is incorrect');
    user.password_hash = await bcrypt.hash(newPassword, 10);
    user.must_change_password = false;
    await repo.save(user);
    return { ok: true };
  }
}
