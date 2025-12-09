import { Type } from 'class-transformer'
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator'

import { TransportType } from 'src/common/enums/batch.enum'
import { UnitType } from 'src/common/enums/order.enum'

export class PricingDTO {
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

export class CreateCalculatorDTO {
  @IsString()
  @IsNotEmpty()
  name_uz: string

  @IsString()
  @IsNotEmpty()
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
  @IsOptional()
  pricing?: PricingDTO[]

  @IsOptional()
  @IsNumber()
  documentation_price?: number
}
