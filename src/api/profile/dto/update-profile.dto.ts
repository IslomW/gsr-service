import { IsOptional, IsString } from 'class-validator'

export class UpdateProfileDTO {
  @IsString()
  @IsOptional()
  phone_number: string

  @IsString()
  @IsOptional()
  first_name: string

  @IsString()
  @IsOptional()
  last_name: string

  @IsString()
  @IsOptional()
  birth_date?: Date

  @IsString()
  @IsOptional()
  company_name?: string

  @IsString()
  @IsOptional()
  avatar: string
}
