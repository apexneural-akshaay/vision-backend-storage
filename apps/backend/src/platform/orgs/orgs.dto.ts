import { IsString, IsEmail, IsOptional, MinLength } from 'class-validator';

export class CreateOrgDto {
  @IsString()
  name: string;

  @IsString()
  slug: string;
}

export class CreateOrgAdminDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;
}

export class UpdateOrgDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() logo_url?: string;
}
