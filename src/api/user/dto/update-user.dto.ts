import { IsOptional, IsPhoneNumber, IsString } from 'class-validator'

export class UpdateUserDTO {
  @IsOptional()
  @IsString()
  @IsPhoneNumber()
  phone_number: string

  @IsOptional()
  @IsString()
  user_id: string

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

  @IsString()
  @IsOptional()
  created_by: string

  @IsString()
  @IsOptional()
  telegram_id: string
}
