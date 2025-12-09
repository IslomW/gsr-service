import { Transform } from 'class-transformer'
import {
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
} from 'class-validator'

export class CreateUserDTO {
  @IsNotEmpty()
  @IsString()
  @IsPhoneNumber()
  @Transform(({ value }) => value?.trim())
  phone_number: string

  @IsString()
  first_name: string

  @IsString()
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
  user_id: string

  @IsString()
  @IsOptional()
  telegram_id: string
}
