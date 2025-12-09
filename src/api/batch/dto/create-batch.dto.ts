import { Transform, Type } from 'class-transformer'
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator'
import { Types } from 'mongoose'
import { IsObjectId } from 'nestjs-object-id'

import { BatchType, TransportType } from 'src/common/enums/batch.enum'

export class ExtraBatchInfoDTO {
  @IsString()
  @IsOptional()
  invoice_number?: string // for invoice

  @IsString()
  @IsOptional()
  invoiced_date?: string // for invoice

  @IsOptional()
  @IsNumber()
  transportation_costs?: number

  @IsOptional()
  @IsNumber()
  transport_cost_in_cny?: number

  @IsOptional()
  @IsNumber()
  transport_cost_in_usd?: number

  @IsOptional()
  @IsNumber()
  border_cost?: number

  @IsOptional()
  @IsNumber()
  warehouse_cost?: number

  @IsOptional()
  @IsNumber()
  documents_cost?: number // declarant ...
}

export class CreateBatchDTO {
  @IsObjectId()
  @Transform(({ obj }) => new Types.ObjectId(obj.warehouse_id))
  warehouse_id: Types.ObjectId

  @IsString()
  @IsOptional()
  estimated_arrival_date?: Date

  @IsString()
  @IsOptional()
  container_number: string

  @IsString()
  @IsOptional()
  created_time: Date

  @IsEnum(TransportType)
  @IsNotEmpty()
  transport_type: TransportType

  @IsEnum(BatchType)
  @IsNotEmpty()
  batch_type: BatchType

  @IsString()
  @IsOptional()
  upload_at: Date

  @Type(() => ExtraBatchInfoDTO)
  @ValidateNested({ each: true })
  @IsOptional()
  extra_info?: ExtraBatchInfoDTO
}

export class UpdateBatchDTO {
  @IsObjectId()
  @IsOptional()
  @Transform(({ obj }) => new Types.ObjectId(obj.warehouse_id))
  warehouse_id?: Types.ObjectId

  @IsString()
  @IsOptional()
  estimated_arrival_date?: Date

  @IsString()
  @IsOptional()
  container_number?: string

  @IsString()
  @IsOptional()
  created_time?: Date

  @IsEnum(TransportType)
  @IsOptional()
  transport_type?: TransportType

  @IsString()
  @IsOptional()
  upload_at?: Date

  @IsEnum(BatchType)
  @IsOptional()
  batch_type?: BatchType

  @Type(() => ExtraBatchInfoDTO)
  @IsOptional()
  extra_info?: ExtraBatchInfoDTO
}

export class UpdateConfirmation {
  @IsBoolean()
  @IsNotEmpty()
  is_ready: boolean
}
