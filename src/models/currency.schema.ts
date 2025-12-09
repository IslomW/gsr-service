import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'

import { CurrencyCode } from 'src/common/enums/currency.enum'

export type CurrencyDocument = HydratedDocument<Currency>

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class Currency {
  @Prop({ required: true, enum: CurrencyCode, unique: true })
  code: CurrencyCode // 'USD', 'EUR', 'CNY'

  @Prop({ required: true })
  name: string // 'US Dollar', 'Euro', 'Chinese Yuan'

  @Prop({ required: true })
  rate_to_uzs: number
}

export const CurrencySchema = SchemaFactory.createForClass(Currency)
