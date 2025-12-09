import { Expose } from 'class-transformer'
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator'

export class SignInDTO {
  @IsString()
  phone_number: string

  @IsString()
  @IsOptional()
  telegram_id: string

  @IsNumber()
  code: number

  @IsString()
  code_hash: string
}

export class SignUpDTO {
  @IsString()
  phone_number: string

  @IsString()
  @IsOptional()
  telegram_id: string

  @IsString()
  @IsOptional()
  first_name: string

  @IsString()
  @IsOptional()
  last_name: string

  @IsString()
  @IsOptional()
  language: string
}

export class SignInResponseDTO {
  @Expose()
  access_token: string
}

export class SignInWithTelegramDTO {
  @IsString()
  @IsOptional()
  init_data?: string

  @IsString()
  @IsOptional()
  telegram_id?: string
}

export class LoginWithTelegramDTO {
  @IsString()
  @IsNotEmpty()
  telegram_id: string
}
