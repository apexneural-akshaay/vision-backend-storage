import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IsString, IsOptional } from 'class-validator';
import { Branch } from '../../entities/branch.entity';

export class CreateBranchDto {
  @IsString() name: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() timezone?: string;
}

@Injectable()
export class OrgBranchesService {
  constructor(
    @InjectRepository(Branch) private repo: Repository<Branch>,
  ) {}

  async findAll(orgId: string) {
    return this.repo.find({ where: { org_id: orgId }, order: { created_at: 'DESC' } });
  }

  async create(dto: CreateBranchDto, orgId: string) {
    const branch = this.repo.create({ ...dto, org_id: orgId, status: 'pending' });
    return this.repo.save(branch);
  }
}
