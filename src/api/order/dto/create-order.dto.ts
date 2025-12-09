import { Transform, Type } from 'class-transformer'
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator'
import { Types } from 'mongoose'
import { IsObjectId } from 'nestjs-object-id'

import { TransitZoneStatus } from 'src/models/order.schema'

import { CustomsPayer, OrderStatus } from 'src/common/enums/order-status.enum'
import { BoxMaterial } from 'src/common/enums/order.enum'

export class ExtraOrderInfoDTO {
  @IsString()
  @IsOptional()
  note?: string

  @IsNumber()
  @IsOptional()
  base?: number

  @IsEnum(CustomsPayer)
  @IsOptional()
  customs_paid_by?: CustomsPayer

  @IsString()
  @IsOptional()
  hash_code?: string

  @IsString()
  @IsOptional()
  description_of_hash?: string

  @IsString()
  @IsOptional()
  unit_of_hash?: string

  @IsNumber()
  @IsOptional()
  amount_of_hash?: number

  @IsNumber()
  @IsOptional()
  cct?: number

  @IsNumber()
  @IsOptional()
  cct_cost?: number

  @IsNumber()
  @IsOptional()
  customs_value?: number

  @IsNumber()
  @IsOptional()
  customs_amount?: number

  @IsNumber()
  @IsOptional()
  china_debt_in_usd?: number

  @IsNumber()
  @IsOptional()
  china_debt_in_cny?: number

  @IsNumber()
  @IsOptional()
  freight_cost?: number

  @IsNumber()
  @IsOptional()
  customs_value_with_service_in_usd?: number
}

export class CreateOrderDTO {
  @IsObjectId()
  @Transform(({ obj }) => new Types.ObjectId(obj.user))
  user: Types.ObjectId

  @IsObjectId()
  @IsOptional()
  @Transform(({ obj }) => new Types.ObjectId(obj.batch))
  batch?: Types.ObjectId

  @IsObjectId()
  @IsOptional()
  @Transform(({ obj }) => new Types.ObjectId(obj.warehouse))
  warehouse?: Types.ObjectId

  @IsString()
  @IsOptional()
  description?: string

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  order_date?: Date

  @IsEnum(OrderStatus)
  @IsOptional()
  status?: OrderStatus

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  images?: string[]

  @IsEnum(TransitZoneStatus)
  @IsOptional()
  transit_zone?: TransitZoneStatus

  @IsNumber()
  @IsOptional()
  box_count: number

  @IsNumber()
  @IsOptional()
  box_items: number

  @IsNumber()
  @IsOptional()
  gross_weight: number

  @IsNumber()
  @IsOptional()
  net_weight?: number

  @IsNumber()
  @IsOptional()
  box_height: number

  @IsNumber()
  @IsOptional()
  box_width: number

  @IsNumber()
  @IsOptional()
  box_length: number

  @IsBoolean()
  @IsOptional()
  is_archived?: boolean

  @IsNumber()
  @IsOptional()
  total_cost?: number

  @IsEnum(BoxMaterial)
  @IsNotEmpty()
  box_material: BoxMaterial

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  arrival_time: Date

  @IsDate()
  @IsNotEmpty()
  @Type(() => Date)
  received_date: Date

  @IsNumber()
  @IsOptional()
  additional_costs?: number
}

export class OrderStatusDTO {
  @IsEnum(OrderStatus)
  status: string
}
