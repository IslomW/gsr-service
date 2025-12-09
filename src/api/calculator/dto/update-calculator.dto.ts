import { Type } from 'class-transformer'
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator'

import { TransportType } from 'src/common/enums/batch.enum'
import { UnitType } from 'src/common/enums/order.enum'

class PricingDTO {
  @IsString()
  @IsOptional()
  weight_range: string

  @IsEnum(UnitType)
  @IsOptional()
  unit: UnitType

  @IsNumber()
  @IsOptional()
  price: number

  @IsNumber()
  @IsOptional()
  dangerous_goods_price: number

  @IsNumber()
  @IsOptional()
  price_with_customs: number
}

export class UpdateCalculatorDTO {
  @IsString()
  @IsOptional()
  name_uz: string

  @IsString()
  @IsOptional()
  name_ru: string

  @IsString()
  @IsOptional()
  name_en?: string

  @IsString()
  @IsOptional()
  name_cn?: string

  @IsString()
  @IsOptional()
  description_uz?: string

  @IsString()
  @IsOptional()
  description_ru?: string

  @IsString()
  @IsOptional()
  description_en?: string

  @IsString()
  @IsOptional()
  description_cn?: string

  @IsEnum(TransportType)
  @IsOptional()
  transport_type: TransportType

  @IsBoolean()
  @IsOptional()
  is_dangerous_goods?: boolean

  @IsBoolean()
  @IsOptional()
  with_customs_clearance?: boolean

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PricingDTO)
  pricing: PricingDTO[]

  @IsOptional()
  @IsNumber()
  documentation_price?: number
}
