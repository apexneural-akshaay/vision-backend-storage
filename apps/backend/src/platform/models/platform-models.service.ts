import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IsString, IsOptional, IsNumber } from 'class-validator';
import { Model } from '../../entities/model.entity';

export class CreateModelDto {
  @IsString() name: string;
  @IsString() version: string;
  @IsOptional() @IsString() framework?: string;
  @IsString() model_s3_path: string;
  @IsString() inference_s3_path: string;
  @IsOptional() @IsString() webhook_endpoint?: string;
  @IsOptional() @IsNumber() accuracy?: number;
}

@Injectable()
export class PlatformModelsService {
  constructor(
    @InjectRepository(Model) private repo: Repository<Model>,
  ) {}

  findAll() {
    return this.repo.find({
      where: { visibility: 'platform', is_deleted: false },
      order: { created_at: 'DESC' },
    });
  }

  async create(dto: CreateModelDto) {
    const model = this.repo.create({ ...dto, visibility: 'platform' });
    return this.repo.save(model);
  }

  async remove(id: string) {
    const model = await this.repo.findOne({ where: { id } });
    if (!model) throw new NotFoundException();
    model.is_deleted = true;
    return this.repo.save(model);
  }
}
