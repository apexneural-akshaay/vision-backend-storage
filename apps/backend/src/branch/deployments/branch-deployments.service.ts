import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IsString, IsOptional, IsObject } from 'class-validator';
import { Deployment } from '../../entities/deployment.entity';
import { Camera } from '../../entities/camera.entity';
import { Model } from '../../entities/model.entity';
import { MacAgent } from '../../entities/mac-agent.entity';
import { Device } from '../../entities/device.entity';
import { S3Service } from '../../utils/s3.service';
import { EncryptionService } from '../../utils/encryption.service';

export class CreateDeploymentDto {
  @IsString() camera_id: string;
  @IsString() model_id: string;
  @IsOptional() @IsObject() config?: Record<string, any>;
}

@Injectable()
export class BranchDeploymentsService {
  constructor(
    @InjectRepository(Deployment) private deployRepo: Repository<Deployment>,
    @InjectRepository(Camera) private cameraRepo: Repository<Camera>,
    @InjectRepository(Model) private modelRepo: Repository<Model>,
    @InjectRepository(MacAgent) private macRepo: Repository<MacAgent>,
    @InjectRepository(Device) private deviceRepo: Repository<Device>,
    private s3: S3Service,
    private encryption: EncryptionService,
  ) {}

  findAll(branchId: string) {
    return this.deployRepo.find({
      where: { branch_id: branchId },
      order: { created_at: 'DESC' },
    });
  }

  async create(dto: CreateDeploymentDto, branchId: string, orgId: string) {
    const camera = await this.cameraRepo.findOne({ where: { id: dto.camera_id } });
    if (!camera) throw new NotFoundException('Camera not found');

    const device = await this.deviceRepo.findOne({ where: { id: camera.device_id, branch_id: branchId } });
    if (!device) throw new BadRequestException('Camera does not belong to this branch');

    const model = await this.modelRepo.findOne({
      where: [
        { id: dto.model_id, visibility: 'platform', is_deleted: false },
        { id: dto.model_id, visibility: 'org', org_id: orgId, is_deleted: false },
      ],
    });
    if (!model) throw new NotFoundException('Model not found or not accessible');

    const agent = await this.macRepo.findOne({ where: { branch_id: branchId, status: 'active' } });
    if (!agent) throw new BadRequestException('No active Mac Mini agent for this branch');

    const existing = await this.deployRepo.findOne({
      where: { camera_id: dto.camera_id, status: 'running' },
    });
    if (existing) throw new BadRequestException('Camera already has a running deployment');

    // Build presigned URLs for model + inference script
    const modelUrl = await this.s3.getPresignedUploadUrl(model.model_s3_path);
    const inferenceUrl = await this.s3.getPresignedUploadUrl(model.inference_s3_path);

    // Decrypt device password to build RTSP URL if needed
    let rtspUrl = camera.rtsp_url;
    if (device.password_enc && !rtspUrl.includes('@')) {
      const password = this.encryption.decrypt(device.password_enc);
      rtspUrl = `rtsp://${device.username}:${password}@${device.ip_address}:${device.port}/ch${camera.channel}`;
    }

    const deploymentId = require('crypto').randomUUID();
    const pipeline = {
      deployment_id: deploymentId,
      rtsp_url: rtspUrl,
      model_presigned_url: modelUrl,
      inference_script_presigned_url: inferenceUrl,
      event_types: ['person_detected'],
      config: dto.config ?? { confidence_threshold: 0.7, frame_interval: 5 },
    };

    const deployment = this.deployRepo.create({
      id: deploymentId,
      branch_id: branchId,
      camera_id: dto.camera_id,
      model_id: dto.model_id,
      mac_agent_id: agent.id,
      pipeline,
      status: 'running',
    });

    return this.deployRepo.save(deployment);
  }

  async stop(id: string, branchId: string) {
    const deployment = await this.deployRepo.findOne({ where: { id, branch_id: branchId } });
    if (!deployment) throw new NotFoundException('Deployment not found');
    deployment.status = 'stopped';
    deployment.stopped_at = new Date();
    return this.deployRepo.save(deployment);
  }
}
