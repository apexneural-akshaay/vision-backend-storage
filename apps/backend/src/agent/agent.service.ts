import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IsString, IsOptional } from 'class-validator';
import { MacAgent } from '../entities/mac-agent.entity';
import { Deployment } from '../entities/deployment.entity';
import { Event } from '../entities/event.entity';
import { S3Service } from '../utils/s3.service';
import { v4 as uuidv4 } from 'uuid';

export class RegisterAgentDto {
  @IsString() branch_id: string;
  @IsString() serial_number: string;
  @IsOptional() @IsString() ip_local?: string;
  @IsOptional() @IsString() os_version?: string;
  @IsOptional() @IsString() agent_version?: string;
}

export class HeartbeatDto {
  @IsOptional() @IsString() ip_local?: string;
  @IsOptional() @IsString() agent_version?: string;
}

export class PushEventDto {
  @IsString() deployment_id: string;
  @IsString() event_type: string;
  @IsOptional() @IsString() image_s3_key?: string;
  @IsString() triggered_at: string;
  @IsOptional() metadata?: Record<string, any>;
}

@Injectable()
export class AgentService {
  constructor(
    @InjectRepository(MacAgent) private macRepo: Repository<MacAgent>,
    @InjectRepository(Deployment) private deployRepo: Repository<Deployment>,
    @InjectRepository(Event) private eventRepo: Repository<Event>,
    private s3: S3Service,
  ) {}

  async register(agent: MacAgent, dto: RegisterAgentDto) {
    agent.serial_number = dto.serial_number;
    agent.ip_local = dto.ip_local;
    agent.os_version = dto.os_version;
    agent.agent_version = dto.agent_version;
    agent.status = 'active';
    agent.registered_at = new Date();
    return this.macRepo.save(agent);
  }

  async heartbeat(agent: MacAgent, dto: HeartbeatDto) {
    agent.last_heartbeat = new Date();
    agent.status = 'active';
    if (dto.ip_local) agent.ip_local = dto.ip_local;
    if (dto.agent_version) agent.agent_version = dto.agent_version;
    await this.macRepo.save(agent);
    return { ok: true };
  }

  async getJobs(agent: MacAgent) {
    const deployments = await this.deployRepo.find({
      where: { branch_id: agent.branch_id, status: 'running' },
    });
    return deployments.map(d => ({
      deployment_id: d.id,
      pipeline: d.pipeline,
    }));
  }

  async getPresignedUrl(agent: MacAgent, deploymentId: string, filename: string) {
    const deployment = await this.deployRepo.findOne({
      where: { id: deploymentId, branch_id: agent.branch_id },
    });
    if (!deployment) throw new NotFoundException('Deployment not found');

    // Get org_id via deployment's branch
    const key = `snapshots/${uuidv4()}/${filename}`;
    const presigned_url = await this.s3.getPresignedUploadUrl(key, 300);
    return { presigned_url, s3_key: key };
  }

  async pushEvent(agent: MacAgent, dto: PushEventDto) {
    const deployment = await this.deployRepo.findOne({
      where: { id: dto.deployment_id, branch_id: agent.branch_id },
    });
    if (!deployment) throw new NotFoundException('Deployment not found');

    const event = this.eventRepo.create({
      deployment_id: deployment.id,
      camera_id: deployment.camera_id,
      branch_id: deployment.branch_id,
      org_id: await this.getOrgIdForBranch(deployment.branch_id),
      event_type: dto.event_type,
      image_s3_key: dto.image_s3_key,
      metadata: dto.metadata,
      triggered_at: new Date(dto.triggered_at),
    });

    return this.eventRepo.save(event);
  }

  private async getOrgIdForBranch(branchId: string): Promise<string> {
    const result = await this.macRepo.query(
      `SELECT org_id FROM branches WHERE id = $1`,
      [branchId],
    );
    return result[0]?.org_id;
  }
}
