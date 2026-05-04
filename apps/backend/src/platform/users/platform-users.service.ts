import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { PlatformUser } from '../../entities/platform-user.entity';
import { IsEmail, IsString, IsIn } from 'class-validator';

export class CreatePlatformUserDto {
  @IsString() name: string;
  @IsEmail() email: string;
  @IsString() password: string;
  @IsIn(['admin', 'viewer']) role: 'admin' | 'viewer';
}

@Injectable()
export class PlatformUsersService {
  constructor(
    @InjectRepository(PlatformUser) private repo: Repository<PlatformUser>,
  ) {}

  findAll() {
    return this.repo.find({
      select: ['id', 'name', 'email', 'role', 'is_active', 'created_at'],
      order: { created_at: 'DESC' },
    });
  }

  async create(dto: CreatePlatformUserDto, createdBy: string) {
    const exists = await this.repo.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already in use');
    const hash = await bcrypt.hash(dto.password, 10);
    const user = this.repo.create({
      ...dto,
      password_hash: hash,
      created_by: createdBy,
      must_change_password: true,
    });
    const saved = await this.repo.save(user);
    return { id: saved.id, email: saved.email, role: saved.role };
  }

  async disable(id: string) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException();
    user.is_active = false;
    return this.repo.save(user);
  }

  async enable(id: string) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException();
    user.is_active = true;
    return this.repo.save(user);
  }
}
