import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'

export type WarehouseDocument = HydratedDocument<Warehouse>

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class Warehouse {
  @Prop()
  receiver: string

  @Prop()
  phone_number?: string

  @Prop()
  recieving_date: string

  @Prop()
  store_address: string

  @Prop()
  short_name: string

  @Prop()
  wechat_id?: string
}

export const WarehouseSchema = SchemaFactory.createForClass(Warehouse)
