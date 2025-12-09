import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

import { OrderStatus } from 'src/common/enums/order-status.enum'
import { BoxMaterial } from 'src/common/enums/order.enum'
import { PaymentStatus } from 'src/common/enums/transaction.enum'

import { ExtraOrderInfo, ExtraOrderInfoSchema } from './extra-order-info.schema'

export enum TransitZoneStatus {
  KZ = 'kz',
  KG = 'kg',
}

export enum OrderType {
  PARTIAL = 'partial',
  FULL = 'full',
}

export type OrderDocument = HydratedDocument<Order>

export class StatusHistory {
  @Prop({ default: OrderStatus.IN_CHINA_WAREHOUSE, enum: OrderStatus })
  status: OrderStatus

  @Prop()
  date: Date
}

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class Order {
  @Prop({ type: Types.ObjectId, ref: 'User', indexed: true })
  user: Types.ObjectId

  @Prop({ type: Types.ObjectId, ref: 'Batch', index: true })
  batch?: Types.ObjectId

  @Prop({ type: Types.ObjectId, ref: 'Warehouse', index: true })
  warehouse: Types.ObjectId

  @Prop({ default: OrderStatus.IN_CHINA_WAREHOUSE, enum: OrderStatus })
  status: OrderStatus

  @Prop([{ status: { type: String, enum: OrderStatus }, date: Date }])
  status_history: StatusHistory[]

  @Prop()
  description?: string

  @Prop()
  status_updated_at: Date

  @Prop()
  box_count: number

  @Prop()
  box_items: number

  @Prop()
  total_count: number // total count of box item

  @Prop()
  net_weight: number

  @Prop()
  gross_weight: number

  @Prop()
  total_gross_weight: number

  @Prop()
  average_weight: number

  @Prop()
  box_height?: number

  @Prop()
  box_width?: number

  @Prop()
  box_length?: number

  @Prop()
  order_volume?: number // height * width * lenght

  @Prop()
  order_date: Date // for partial orders

  @Prop({ default: 0 })
  total_cost?: number

  @Prop({ enum: BoxMaterial })
  box_material: BoxMaterial

  @Prop()
  images: string[]

  @Prop()
  arrival_time: Date

  @Prop()
  received_date: Date

  @Prop({ default: OrderType.FULL, enum: OrderType })
  order_type: OrderType

  @Prop({ enum: TransitZoneStatus })
  transit_zone: TransitZoneStatus

  @Prop({ default: false })
  is_archived: boolean

  @Prop({ type: Types.ObjectId, ref: 'Batch', index: true })
  old_batch?: Types.ObjectId

  @Prop({ enum: PaymentStatus, default: PaymentStatus.PENDING })
  payment_status: PaymentStatus

  @Prop({ default: 0 })
  additional_costs: number

  @Prop({ type: ExtraOrderInfoSchema, default: () => ({}) })
  extra_info: ExtraOrderInfo

  @Prop({ default: Date.now })
  created_at: Date
}

export const OrderSchema = SchemaFactory.createForClass(Order)
OrderSchema.index({ user: 1 })
OrderSchema.index({ status: 1 })
