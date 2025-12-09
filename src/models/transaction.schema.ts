import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document, Types } from 'mongoose'

import { CurrencyCode } from 'src/common/enums/currency.enum'
import { PaymentMethod } from 'src/common/enums/transaction.enum'

export type TransactionDocument = Transaction & Document

@Schema({ timestamps: true })
export class Transaction {
  @Prop({ required: false, ref: 'Batch' })
  batch: Types.ObjectId

  @Prop({ required: true, ref: 'User' })
  user: Types.ObjectId

  @Prop({ required: true })
  amount: number

  @Prop({ enum: CurrencyCode })
  currency?: CurrencyCode

  @Prop()
  converted_amount?: number

  @Prop()
  conversion_rate?: number

  @Prop({ default: Date.now })
  date: Date

  @Prop()
  received_by?: string

  @Prop({ enum: PaymentMethod })
  payment_method?: PaymentMethod
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction)
