import { Transform } from 'class-transformer'
import { IsEnum, IsOptional, IsString } from 'class-validator'
import { Types } from 'mongoose'
import { IsObjectId } from 'nestjs-object-id'

import { Role } from 'src/common/enums/role.enum'

export class UpdateAdminDTO {
  @IsString()
  @IsOptional()
  first_name: string

  @IsString()
  @IsOptional()
  last_name: string

  @IsString()
  @IsOptional()
  father_name: string

  @IsString()
  @IsOptional()
  dob: Date

  @IsString()
  @IsOptional()
  phone?: string

  @IsEnum(Role)
  role: Role

  @IsString()
  @IsOptional()
  password: string

  @IsObjectId()
  @IsOptional()
  @Transform(({ obj }) => new Types.ObjectId(obj.warehouse))
  warehouse?: Types.ObjectId
}
