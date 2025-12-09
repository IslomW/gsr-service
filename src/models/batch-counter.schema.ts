import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'

import { BatchType } from 'src/common/enums/batch.enum'

export type BatchCounterDocument = HydratedDocument<BatchCounter>

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class BatchCounter {
  @Prop({ required: true })
  year: number

  @Prop({ enum: BatchType, required: true })
  batch_type: BatchType

  @Prop({ type: String, required: true })
  warehouse: string

  @Prop({ type: String, required: true })
  transport_type: string

  @Prop({ default: 0 })
  serial: number
}

export const BatchCounterSchema = SchemaFactory.createForClass(BatchCounter)
