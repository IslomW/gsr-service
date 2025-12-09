import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'

import { TransportType } from 'src/common/enums/batch.enum'
import { UnitType } from 'src/common/enums/order.enum'

export type CalculatorDocument = HydratedDocument<Calculator>

@Schema({
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
})
export class Calculator {
  @Prop()
  name_uz: string

  @Prop()
  name_ru: string

  @Prop()
  name_en?: string

  @Prop()
  name_cn?: string

  @Prop()
  description_uz?: string

  @Prop()
  description_ru?: string

  @Prop()
  description_en?: string

  @Prop()
  description_cn?: string

  @Prop({ required: false, enum: TransportType })
  transport_type: string

  @Prop({ default: false })
  is_dangerous_goods: boolean

  @Prop({ default: false })
  with_customs_clearance: boolean

  @Prop({
    type: [
      {
        weight_range: { type: String },
        unit: {
          type: String,
          enum: UnitType,
        },
        price: { type: Number },
        dangerous_goods_price: { type: Number, default: 0 },
        price_with_customs: { type: Number, default: 0 },
      },
    ],
  })
  pricing: Array<{
    weight_range: string
    unit: string
    price: number
    dangerous_goods_price: number
    price_with_customs: number
  }>

  @Prop()
  kg_in_1m3?: number

  @Prop()
  price_per_kg?: number

  @Prop({ default: 0 })
  documentation_price?: number
}

export const CalculatorSchema = SchemaFactory.createForClass(Calculator)
CalculatorSchema.index({ created_at: 1 })
