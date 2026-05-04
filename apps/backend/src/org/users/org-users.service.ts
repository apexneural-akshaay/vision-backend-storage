import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { IsString, IsEmail, IsIn, ValidateNested, ArrayMinSize, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { OrgUser } from '../../entities/org-user.entity';
import { BranchUser } from '../../entities/branch-user.entity';
import { BranchUserRole, BranchRole } from '../../entities/branch-user-role.entity';
import { Branch } from '../../entities/branch.entity';
import { Org } from '../../entities/org.entity';
import { EmailService } from '../../utils/email.service';

export class CreateOrgUserDto {
  @IsString() name: string;
  @IsEmail() email: string;
  @IsIn(['org_admin', 'org_viewer']) role: 'org_admin' | 'org_viewer';
}

export class BranchAssignmentDto {
  @IsString() branch_id: string;
  @IsIn(['branch_admin', 'branch_viewer']) role: BranchRole;
}

export class CreateBranchUserDto {
  @IsString() name: string;
  @IsEmail() email: string;
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BranchAssignmentDto)
  assignments: BranchAssignmentDto[];
}

export class UpdateBranchUserAssignmentsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BranchAssignmentDto)
  assignments: BranchAssignmentDto[];
}

const ORG_ROLE_LABEL = {
  org_admin: 'Org Admin',
  org_viewer: 'Org Viewer',
} as const;

const BRANCH_ROLE_LABEL: Record<BranchRole, string> = {
  branch_admin: 'Branch Admin',
  branch_viewer: 'Branch Viewer',
};

@Injectable()
export class OrgUsersService {
  constructor(
    @InjectRepository(OrgUser) private orgUserRepo: Repository<OrgUser>,
    @InjectRepository(BranchUser) private branchUserRepo: Repository<BranchUser>,
    @InjectRepository(BranchUserRole) private rolesRepo: Repository<BranchUserRole>,
    @InjectRepository(Branch) private branchRepo: Repository<Branch>,
    @InjectRepository(Org) private orgRepo: Repository<Org>,
    private email: EmailService,
  ) {}

  findOrgUsers(orgId: string) {
    return this.orgUserRepo.find({
      where: { org_id: orgId },
      select: ['id', 'name', 'email', 'role', 'is_active', 'created_at'],
      order: { created_at: 'DESC' },
    });
  }

  async findBranchUsers(orgId: string, branchId?: string) {
    let userIds: string[] | undefined;
    if (branchId) {
      const assignments = await this.rolesRepo.find({ where: { branch_id: branchId } });
      userIds = assignments.map(a => a.branch_user_id);
      if (userIds.length === 0) return [];
    }

    const users = await this.branchUserRepo.find({
      where: userIds
        ? { org_id: orgId, id: In(userIds) }
        : { org_id: orgId },
      select: ['id', 'name', 'email', 'is_active', 'created_at'],
      order: { created_at: 'DESC' },
    });
    if (users.length === 0) return [];

    const allAssignments = await this.rolesRepo.find({
      where: { branch_user_id: In(users.map(u => u.id)) },
    });
    const branches = await this.branchRepo.find({
      where: { id: In([...new Set(allAssignments.map(a => a.branch_id))]) },
    });
    const branchById = new Map(branches.map(b => [b.id, b]));

    return users.map(u => ({
      ...u,
      assignments: allAssignments
        .filter(a => a.branch_user_id === u.id)
        .map(a => ({
          branch_id: a.branch_id,
          branch_name: branchById.get(a.branch_id)?.name ?? null,
          role: a.role,
        })),
    }));
  }

  async createOrgUser(dto: CreateOrgUserDto, orgId: string, createdBy: string) {
    const exists = await this.orgUserRepo.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already in use');
    const tempPass = randomBytes(6).toString('hex');
    const hash = await bcrypt.hash(tempPass, 10);
    const user = this.orgUserRepo.create({
      ...dto,
      org_id: orgId,
      password_hash: hash,
      created_by: createdBy,
      must_change_password: true,
    });
    const saved = await this.orgUserRepo.save(user);

    const org = await this.orgRepo.findOne({ where: { id: orgId } });
    const emailRes = await this.email.sendCredentials({
      to: dto.email,
      name: dto.name,
      tempPassword: tempPass,
      roleLabel: ORG_ROLE_LABEL[dto.role],
      scopeLabel: org?.name,
    });

    return {
      id: saved.id,
      email: saved.email,
      role: saved.role,
      temp_password: tempPass,
      email_sent: emailRes.ok,
      email_error: emailRes.error,
    };
  }

  async disableOrgUser(id: string, orgId: string) {
    const user = await this.orgUserRepo.findOne({ where: { id, org_id: orgId } });
    if (!user) throw new NotFoundException();
    user.is_active = false;
    return this.orgUserRepo.save(user);
  }

  async enableOrgUser(id: string, orgId: string) {
    const user = await this.orgUserRepo.findOne({ where: { id, org_id: orgId } });
    if (!user) throw new NotFoundException();
    user.is_active = true;
    return this.orgUserRepo.save(user);
  }

  async disableBranchUser(id: string, orgId: string) {
    const user = await this.branchUserRepo.findOne({ where: { id, org_id: orgId } });
    if (!user) throw new NotFoundException();
    user.is_active = false;
    return this.branchUserRepo.save(user);
  }

  async enableBranchUser(id: string, orgId: string) {
    const user = await this.branchUserRepo.findOne({ where: { id, org_id: orgId } });
    if (!user) throw new NotFoundException();
    user.is_active = true;
    return this.branchUserRepo.save(user);
  }

  private async resolveAndValidateAssignments(
    assignments: BranchAssignmentDto[],
    orgId: string,
  ): Promise<{ branches: Map<string, Branch> }> {
    const branchIds = [...new Set(assignments.map(a => a.branch_id))];
    if (branchIds.length !== assignments.length) {
      throw new BadRequestException('Duplicate branch_id in assignments');
    }
    const branches = await this.branchRepo.find({
      where: { id: In(branchIds), org_id: orgId, status: 'approved' },
    });
    if (branches.length !== branchIds.length) {
      throw new NotFoundException('One or more branches not found or not approved in your org');
    }
    return { branches: new Map(branches.map(b => [b.id, b])) };
  }

  async createBranchUser(dto: CreateBranchUserDto, orgId: string, createdBy: string) {
    const { branches } = await this.resolveAndValidateAssignments(dto.assignments, orgId);

    const exists = await this.branchUserRepo.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already in use');

    const tempPass = randomBytes(6).toString('hex');
    const hash = await bcrypt.hash(tempPass, 10);
    const user = this.branchUserRepo.create({
      name: dto.name,
      email: dto.email,
      org_id: orgId,
      password_hash: hash,
      created_by: createdBy,
      must_change_password: true,
    });
    const saved = await this.branchUserRepo.save(user);

    const roleRows = dto.assignments.map(a =>
      this.rolesRepo.create({
        branch_user_id: saved.id,
        branch_id: a.branch_id,
        role: a.role,
      }),
    );
    await this.rolesRepo.save(roleRows);

    const org = await this.orgRepo.findOne({ where: { id: orgId } });
    const scope = dto.assignments
      .map(a => `${branches.get(a.branch_id)?.name} (${BRANCH_ROLE_LABEL[a.role]})`)
      .join(', ');
    const emailRes = await this.email.sendCredentials({
      to: dto.email,
      name: dto.name,
      tempPassword: tempPass,
      roleLabel: 'Branch User',
      scopeLabel: org ? `${org.name} – ${scope}` : scope,
    });

    return {
      id: saved.id,
      email: saved.email,
      assignments: dto.assignments,
      temp_password: tempPass,
      email_sent: emailRes.ok,
      email_error: emailRes.error,
    };
  }

  async updateBranchUserAssignments(
    id: string,
    dto: UpdateBranchUserAssignmentsDto,
    orgId: string,
  ) {
    const user = await this.branchUserRepo.findOne({ where: { id, org_id: orgId } });
    if (!user) throw new NotFoundException('Branch user not found');

    await this.resolveAndValidateAssignments(dto.assignments, orgId);

    await this.rolesRepo.delete({ branch_user_id: id });
    const roleRows = dto.assignments.map(a =>
      this.rolesRepo.create({
        branch_user_id: id,
        branch_id: a.branch_id,
        role: a.role,
      }),
    );
    await this.rolesRepo.save(roleRows);

    return { id, assignments: dto.assignments };
  }
}
