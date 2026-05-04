import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import { IsString, IsOptional, IsNumber, IsIn } from 'class-validator';
import { Device } from '../../entities/device.entity';
import { EncryptionService } from '../../utils/encryption.service';

export class CreateDeviceDto {
  @IsString() name: string;
  @IsIn(['NVR', 'DVR', 'RTSP']) type: 'NVR' | 'DVR' | 'RTSP';
  @IsString() ip_address: string;
  @IsOptional() @IsNumber() port?: number;
  @IsOptional() @IsString() username?: string;
  @IsOptional() @IsString() password?: string;
}

@Injectable()
export class BranchDevicesService {
  constructor(
    @InjectRepository(Device) private repo: Repository<Device>,
    private encryption: EncryptionService,
  ) {}

  findAll(branchId: string) {
    return this.repo.find({ where: { branch_id: branchId } });
  }

  async create(dto: CreateDeviceDto, branchId: string) {
    const device_id = randomBytes(4).toString('hex').toUpperCase();
    const password_enc = dto.password ? this.encryption.encrypt(dto.password) : null;
    const { password, ...rest } = dto as any;
    const device = this.repo.create({
      ...rest,
      device_id,
      branch_id: branchId,
      password_enc,
    });
    return this.repo.save(device);
  }

  async findWithCameras(branchId: string) {
    return this.repo.find({ where: { branch_id: branchId } });
  }
}
