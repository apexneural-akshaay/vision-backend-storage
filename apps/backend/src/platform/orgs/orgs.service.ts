import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';
import { Org } from '../../entities/org.entity';
import { OrgUser } from '../../entities/org-user.entity';
import { EmailService } from '../../utils/email.service';
import { CreateOrgDto, CreateOrgAdminDto, UpdateOrgDto } from './orgs.dto';

@Injectable()
export class OrgsService {
  constructor(
    @InjectRepository(Org) private orgRepo: Repository<Org>,
    @InjectRepository(OrgUser) private orgUserRepo: Repository<OrgUser>,
    private email: EmailService,
  ) {}

  async findAll() {
    return this.orgRepo.find({ order: { created_at: 'DESC' } });
  }

  async findOne(id: string) {
    const org = await this.orgRepo.findOne({ where: { id } });
    if (!org) throw new NotFoundException('Org not found');
    return org;
  }

  async create(dto: CreateOrgDto, createdBy: string) {
    const exists = await this.orgRepo.findOne({ where: { slug: dto.slug } });
    if (exists) throw new ConflictException('Slug already taken');

    const org = this.orgRepo.create({
      name: dto.name,
      slug: dto.slug,
      org_code: randomBytes(4).toString('hex').toUpperCase(),
      created_by: createdBy,
    });
    return this.orgRepo.save(org);
  }

  async update(id: string, dto: UpdateOrgDto) {
    const org = await this.findOne(id);
    Object.assign(org, dto);
    return this.orgRepo.save(org);
  }

  async disable(id: string) {
    const org = await this.findOne(id);
    org.is_active = false;
    return this.orgRepo.save(org);
  }

  async createOrgAdmin(orgId: string, dto: CreateOrgAdminDto, createdBy: string) {
    const org = await this.findOne(orgId);
    const exists = await this.orgUserRepo.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already in use');

    const tempPassword = randomBytes(6).toString('hex');
    const hash = await bcrypt.hash(tempPassword, 10);

    const user = this.orgUserRepo.create({
      org_id: orgId,
      name: dto.name,
      email: dto.email,
      password_hash: hash,
      role: 'org_admin',
      must_change_password: true,
    });
    const saved = await this.orgUserRepo.save(user);

    const emailRes = await this.email.sendOrgAdminCredentials({
      to: dto.email,
      name: dto.name,
      orgName: org.name,
      tempPassword,
    });

    return {
      id: saved.id,
      email: saved.email,
      role: saved.role,
      temp_password: tempPassword,
      email_sent: emailRes.ok,
      email_error: emailRes.error,
    };
  }
}
