import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsBoolean, IsNumber, IsOptional, Min } from 'class-validator'
import { Types } from 'mongoose'
import { IsObjectId } from 'nestjs-object-id'

export class CalculateDTO {
  @IsNumber()
  @Min(0)
  weight: number

  @IsNumber()
  @Min(0)
  volume: number

  @IsObjectId()
  @IsOptional()
  @Transform(({ value }) => new Types.ObjectId(value))
  @ApiProperty({
    type: String,
    format: 'ObjectId',
    example: '676a9f207c98b86d4d4bea8e',
  })
  transport_type?: string

  @IsBoolean()
  @IsOptional()
  is_dangerous_goods: boolean

  @IsBoolean()
  @IsOptional()
  with_customs_clearance: boolean
}
