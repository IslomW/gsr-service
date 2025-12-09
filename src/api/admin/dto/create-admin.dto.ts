import { Transform } from 'class-transformer'
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator'
import { Types } from 'mongoose'
import { IsObjectId } from 'nestjs-object-id'

import { Role } from 'src/common/enums/role.enum'

export class CreateAdminDTO {
  @IsString()
  @IsNotEmpty()
  first_name: string

  @IsString()
  last_name: string

  @IsString()
  father_name: string

  @IsDateString()
  @IsOptional()
  dob?: Date

  @IsString()
  @IsNotEmpty()
  phone: string

  @IsString()
  @IsNotEmpty()
  password: string

  @IsEnum(Role)
  @IsNotEmpty()
  role: Role

  @IsObjectId()
  @IsOptional()
  @Transform(({ obj }) => new Types.ObjectId(obj?.warehouse))
  warehouse?: Types.ObjectId
}

export class AdminLastLoginTimeDTO {
  @IsString()
  last_login_time: Date
}
