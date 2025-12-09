import { Transform, Type } from 'class-transformer'
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator'
import { Types } from 'mongoose'
import { IsObjectId } from 'nestjs-object-id'

import { TransitZoneStatus } from 'src/models/order.schema'

import { OrderStatus } from 'src/common/enums/order-status.enum'
import { BoxMaterial } from 'src/common/enums/order.enum'

import { ExtraOrderInfoDTO } from './create-order.dto'

export class UpdateOrderDTO {
  @IsObjectId()
  @IsOptional()
  @Transform(({ obj }) => new Types.ObjectId(obj.batch))
  batch?: Types.ObjectId

  @IsObjectId()
  @IsOptional()
  @Transform(({ obj }) => new Types.ObjectId(obj.user))
  user?: Types.ObjectId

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
  total_count: number

  @IsNumber()
  @IsOptional()
  gross_weight: number

  @IsNumber()
  @IsOptional()
  net_weight?: number

  @IsNumber()
  @IsOptional()
  average_weight: number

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

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  status_updated_at?: Date

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  arrival_time?: Date

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  received_date?: Date

  @IsNumber()
  @IsOptional()
  additional_costs?: number

  @IsEnum(BoxMaterial)
  @IsOptional()
  box_material?: BoxMaterial

  @Type(() => ExtraOrderInfoDTO)
  @ValidateNested({ each: true })
  @IsOptional()
  extra_info?: ExtraOrderInfoDTO
}

export class TransitZoneSDTO {
  @IsEnum(TransitZoneStatus)
  @IsOptional()
  transit_zone: TransitZoneStatus

  @IsString()
  @IsOptional()
  invoice_number: string

  @IsString()
  @IsOptional()
  invoiced_date: string
}
