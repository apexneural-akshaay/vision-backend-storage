import { Global, Module } from '@nestjs/common';
import { S3Service } from './s3.service';
import { EncryptionService } from './encryption.service';
import { EmailService } from './email.service';

@Global()
@Module({
  providers: [S3Service, EncryptionService, EmailService],
  exports: [S3Service, EncryptionService, EmailService],
})
export class UtilsModule {}
