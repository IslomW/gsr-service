import { Expose, Transform, Type } from 'class-transformer'

class PricingResponseDTO {
  @Expose()
  weight_range: string

  @Expose()
  unit: string

  @Expose()
  price: number

  @Expose()
  dangerous_goods_price: number

  @Expose()
  price_with_customs: number
}

export class CalculatorResponseDTO {
  @Expose()
  @Transform(({ obj }) => obj._id)
  _id: string

  @Expose()
  name_uz: string

  @Expose()
  name_ru: string

  @Expose()
  name_en?: string

  @Expose()
  name_cn?: string

  @Expose()
  description_uz?: string

  @Expose()
  description_ru?: string

  @Expose()
  description_en?: string

  @Expose()
  description_cn?: string

  @Expose()
  transport_type: string

  @Expose()
  dangerous_goods: boolean

  @Expose()
  with_customs_clearance: boolean

  @Expose()
  @Type(() => PricingResponseDTO)
  pricing: PricingResponseDTO[]

  @Expose()
  documentation_price?: number

  @Expose()
  created_at: Date
}
