import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IsString, IsNumber, IsOptional } from 'class-validator';
import { Camera } from '../../entities/camera.entity';
import { Device } from '../../entities/device.entity';

export class CreateCameraDto {
  @IsString() device_id: string;
  @IsString() name: string;
  @IsNumber() channel: number;
  @IsString() rtsp_url: string;
  @IsOptional() @IsString() resolution?: string;
}

@Injectable()
export class BranchCamerasService {
  constructor(
    @InjectRepository(Camera) private cameraRepo: Repository<Camera>,
    @InjectRepository(Device) private deviceRepo: Repository<Device>,
  ) {}

  async findByDevice(deviceId: string, branchId: string) {
    const device = await this.deviceRepo.findOne({ where: { id: deviceId, branch_id: branchId } });
    if (!device) throw new NotFoundException('Device not found in this branch');
    return this.cameraRepo.find({ where: { device_id: deviceId } });
  }

  async create(dto: CreateCameraDto, branchId: string) {
    const device = await this.deviceRepo.findOne({ where: { id: dto.device_id, branch_id: branchId } });
    if (!device) throw new NotFoundException('Device not found in this branch');
    const camera = this.cameraRepo.create(dto);
    return this.cameraRepo.save(camera);
  }
}
