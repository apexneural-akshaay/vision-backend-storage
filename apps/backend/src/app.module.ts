import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { DatabaseModule } from './database/database.module';
import { UtilsModule } from './utils/utils.module';
import { JwtStrategy } from './common/guards/jwt.strategy';

// Entities for module-level registration
import { PlatformUser } from './entities/platform-user.entity';
import { Org } from './entities/org.entity';
import { OrgUser } from './entities/org-user.entity';
import { Branch } from './entities/branch.entity';
import { BranchUser } from './entities/branch-user.entity';
import { BranchUserRole } from './entities/branch-user-role.entity';
import { MacAgent } from './entities/mac-agent.entity';
import { Device } from './entities/device.entity';
import { Camera } from './entities/camera.entity';
import { Model } from './entities/model.entity';
import { Deployment } from './entities/deployment.entity';
import { Event } from './entities/event.entity';

// Unified auth
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';

// Platform
import { OrgsController } from './platform/orgs/orgs.controller';
import { OrgsService } from './platform/orgs/orgs.service';
import { PlatformBranchesController } from './platform/branches/platform-branches.controller';
import { PlatformBranchesService } from './platform/branches/platform-branches.service';
import { PlatformUsersController } from './platform/users/platform-users.controller';
import { PlatformUsersService } from './platform/users/platform-users.service';
import { PlatformModelsController } from './platform/models/platform-models.controller';
import { PlatformModelsService } from './platform/models/platform-models.service';
import { PlatformEventsController } from './platform/events/platform-events.controller';

// Org
import { OrgBranchesController } from './org/branches/org-branches.controller';
import { OrgBranchesService } from './org/branches/org-branches.service';
import { OrgUsersController } from './org/users/org-users.controller';
import { OrgUsersService } from './org/users/org-users.service';
import { OrgModelsController } from './org/models/org-models.controller';
import { OrgEventsController } from './org/events/org-events.controller';

// Branch
import { BranchDevicesController } from './branch/devices/branch-devices.controller';
import { BranchDevicesService } from './branch/devices/branch-devices.service';
import { BranchCamerasController } from './branch/cameras/branch-cameras.controller';
import { BranchCamerasService } from './branch/cameras/branch-cameras.service';
import { BranchDeploymentsController } from './branch/deployments/branch-deployments.controller';
import { BranchDeploymentsService } from './branch/deployments/branch-deployments.service';
import { BranchEventsController } from './branch/events/branch-events.controller';

// Agent
import { AgentController } from './agent/agent.controller';
import { AgentService } from './agent/agent.service';
import { AgentGuard } from './common/guards/agent.guard';

// Guards
import { PlatformGuard } from './common/guards/platform.guard';
import { OrgGuard } from './common/guards/org.guard';
import { BranchGuard } from './common/guards/branch.guard';

const ALL_ENTITIES = [
  PlatformUser, Org, OrgUser, Branch, BranchUser, BranchUserRole,
  MacAgent, Device, Camera, Model, Deployment, Event,
];

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    UtilsModule,
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '24h' },
      global: true,
    }),
    TypeOrmModule.forFeature(ALL_ENTITIES),
  ],
  controllers: [
    AuthController,
    // Platform
    OrgsController,
    PlatformBranchesController,
    PlatformUsersController,
    PlatformModelsController,
    PlatformEventsController,
    // Org
    OrgBranchesController,
    OrgUsersController,
    OrgModelsController,
    OrgEventsController,
    // Branch
    BranchDevicesController,
    BranchCamerasController,
    BranchDeploymentsController,
    BranchEventsController,
    // Agent
    AgentController,
  ],
  providers: [
    JwtStrategy,
    // Guards
    PlatformGuard, OrgGuard, BranchGuard, AgentGuard,
    // Auth
    AuthService,
    // Platform services
    OrgsService, PlatformBranchesService,
    PlatformUsersService, PlatformModelsService,
    // Org services
    OrgBranchesService, OrgUsersService,
    // Branch services
    BranchDevicesService, BranchCamerasService,
    BranchDeploymentsService,
    // Agent
    AgentService,
  ],
})
export class AppModule {}
