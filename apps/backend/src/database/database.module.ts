import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PlatformUser } from '../entities/platform-user.entity';
import { Org } from '../entities/org.entity';
import { OrgUser } from '../entities/org-user.entity';
import { Branch } from '../entities/branch.entity';
import { BranchUser } from '../entities/branch-user.entity';
import { BranchUserRole } from '../entities/branch-user-role.entity';
import { MacAgent } from '../entities/mac-agent.entity';
import { Device } from '../entities/device.entity';
import { Camera } from '../entities/camera.entity';
import { Model } from '../entities/model.entity';
import { Deployment } from '../entities/deployment.entity';
import { Event } from '../entities/event.entity';

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        entities: [
          PlatformUser, Org, OrgUser, Branch, BranchUser, BranchUserRole,
          MacAgent, Device, Camera, Model, Deployment, Event,
        ],
        synchronize: false,
        ssl: false,
      }),
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
