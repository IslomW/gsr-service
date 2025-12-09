import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'

import { CustomsPayer } from 'src/common/enums/order-status.enum'

@Schema()
export class ExtraOrderInfo {
  @Prop()
  note?: string

  @Prop()
  base?: number // for customs value

  @Prop({ type: String, enum: CustomsPayer, default: CustomsPayer.SENDER })
  customs_paid_by?: CustomsPayer // customs payer

  @Prop()
  hash_code?: string // for invoice

  @Prop()
  description_of_hash?: string // for hash

  @Prop()
  unit_of_hash?: string // for invoice

  @Prop({ default: 0 })
  amount_of_hash?: number // for invoice in usd

  @Prop({ default: 0 })
  cost_of_per_amount?: number // for invoice (amount_of_hash * total_count)

  @Prop()
  cct?: number // certificate

  @Prop({ default: 0 })
  cct_cost?: number // certificate

  @Prop({ default: 0 })
  customs_value?: number // original customs value

  @Prop({ default: 0 })
  customs_value_in_usd?: number // original customs value

  @Prop({ default: 0 })
  campaign_share?: number

  @Prop({ default: 0 })
  customs_value_with_service?: number // customs value with company service

  @Prop({ default: 0 })
  customs_value_with_service_in_usd?: number // customs value with company service in usd

  @Prop({ default: 0 })
  k?: number // logistics pricing

  @Prop({ default: 0 })
  freight_cost: number

  @Prop({ default: 0 })
  china_debt_in_usd?: number

  @Prop({ default: 0 })
  china_debt_in_cny?: number

  @Prop({ default: 0 })
  cost_per_cbm?: number // total cost per cubic unit

  @Prop({ default: 0 })
  cost_per_kg?: number // total cost per kilogram
}

export const ExtraOrderInfoSchema = SchemaFactory.createForClass(ExtraOrderInfo)
