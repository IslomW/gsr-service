import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

import {
  BatchStatus,
  BatchType,
  TransportType,
} from '../common/enums/batch.enum'
import { ExtraBatchInfo, ExtraBatchInfoSchema } from './extra-batch-info.schema'

export type BatchDocument = HydratedDocument<Batch>

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class Batch {
  @Prop({ unique: true })
  name: string

  @Prop({ required: true, type: Types.ObjectId, ref: 'Warehouse' })
  warehouse_id: string

  @Prop({
    type: [{ type: Types.ObjectId, ref: 'Order' }],
    default: [],
    index: true,
  })
  orders: Types.ObjectId[]

  @Prop({ type: String, enum: BatchStatus, default: BatchStatus.NEW })
  status?: BatchStatus

  @Prop({ type: Boolean, default: false })
  is_ready?: boolean

  @Prop()
  estimated_arrival_date?: Date

  @Prop()
  container_number?: string

  @Prop({ default: false })
  is_archived: boolean

  @Prop({ default: Date.now })
  created_time: Date

  @Prop({ default: Date.now })
  created_at_sort: Date

  @Prop({ type: String, enum: TransportType })
  transport_type: TransportType

  @Prop()
  upload_at?: Date

  @Prop({ enum: BatchType })
  batch_type: BatchType

  @Prop({ type: ExtraBatchInfoSchema, default: () => ({}) })
  extra_info: ExtraBatchInfo
}

export const BatchSchema = SchemaFactory.createForClass(Batch)
BatchSchema.index({ name: 1, status: 1 })
