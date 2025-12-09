import { Transform } from 'class-transformer'
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator'

import { OrderStatus } from 'src/common/enums/order-status.enum'

export class OrderQueryDTO {
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  page?: number

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  limit?: number

  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus

  @IsOptional()
  @IsString()
  user?: string

  @IsOptional()
  @IsString()
  search?: string

  @IsOptional()
  @IsString()
  warehouse?: string
}
