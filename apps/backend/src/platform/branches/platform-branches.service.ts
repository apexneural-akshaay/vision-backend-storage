import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';
import { Branch } from '../../entities/branch.entity';
import { MacAgent } from '../../entities/mac-agent.entity';

@Injectable()
export class PlatformBranchesService {
  constructor(
    @InjectRepository(Branch) private branchRepo: Repository<Branch>,
    @InjectRepository(MacAgent) private macRepo: Repository<MacAgent>,
  ) {}

  async findPending() {
    return this.branchRepo.find({ where: { status: 'pending' }, order: { created_at: 'DESC' } });
  }

  async findAll() {
    return this.branchRepo.find({ order: { created_at: 'DESC' } });
  }

  async approve(id: string, approvedBy: string) {
    const branch = await this.branchRepo.findOne({ where: { id } });
    if (!branch) throw new NotFoundException('Branch not found');
    branch.status = 'approved';
    branch.approved_by = approvedBy;
    branch.approved_at = new Date();
    return this.branchRepo.save(branch);
  }

  async reject(id: string) {
    const branch = await this.branchRepo.findOne({ where: { id } });
    if (!branch) throw new NotFoundException('Branch not found');
    branch.status = 'rejected';
    return this.branchRepo.save(branch);
  }

  async generateMacToken(branchId: string) {
    const branch = await this.branchRepo.findOne({ where: { id: branchId, status: 'approved' } });
    if (!branch) throw new NotFoundException('Approved branch not found');

    const existing = await this.macRepo.findOne({ where: { branch_id: branchId } });
    if (existing) throw new ConflictException('Mac agent already exists for this branch');

    const plainToken = randomBytes(32).toString('hex');
    const hashedToken = await bcrypt.hash(plainToken, 10);

    const agent = this.macRepo.create({
      branch_id: branchId,
      serial_number: `PENDING-${branchId.slice(0, 8)}`,
      secret_token: hashedToken,
      status: 'inactive',
    });
    await this.macRepo.save(agent);

    // Return plain token ONCE — never stored in plaintext
    return { secret_token: plainToken, branch_id: branchId };
  }
}
