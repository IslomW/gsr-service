import { IsEnum, IsOptional, IsString } from 'class-validator'

import { AppLanguages } from 'src/models/profile.schema'
import { DeleteReason } from 'src/models/user-deletion-reason.schema'

export class CreateProfileDTO {
  @IsString()
  @IsOptional()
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
}

export class CreateUserDeleteReasonDTO {
  @IsEnum(DeleteReason)
  type: DeleteReason

  @IsString()
  @IsOptional()
  body?: string
}

export class UpdateUserlangDTO {
  @IsEnum(AppLanguages)
  app_lang: AppLanguages
}
