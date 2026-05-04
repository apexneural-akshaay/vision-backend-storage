import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  app.enableCors({
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5176'],
    credentials: true,
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Vision AI Platform API')
    .setDescription('Cloud backend for the Vision AI multi-tenant platform. Groups: auth, platform, org, branch, agent.')
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', description: 'Human user JWT (platform / org / branch)' },
      'jwt',
    )
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', description: 'Mac Mini agent secret token' },
      'agent-token',
    )
    .addTag('auth', 'Unified login + change password')
    .addTag('platform', 'Platform team endpoints')
    .addTag('org', 'Org user endpoints')
    .addTag('branch', 'Branch user endpoints')
    .addTag('agent', 'Mac Mini agent endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`Backend running on http://localhost:${port}`);
  console.log(`Swagger UI:      http://localhost:${port}/docs`);
}
bootstrap();
