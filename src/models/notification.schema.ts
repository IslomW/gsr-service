import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type NotificationDocument = HydratedDocument<Notification>

export enum Notification_type {
  MAIN = 'main',
  SELF = 'self',
}

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class Notification {
  @Prop({
    type: {
      uz: String,
      ru: String,
    },
  })
  title: { uz: string; ru: string }

  @Prop({
    type: {
      uz: String,
      ru: String,
    },
  })
  body: { uz: string; ru: string }

  @Prop({
    type: {
      uz: String,
      ru: String,
    },
  })
  image?: { uz: string; ru: string }

  @Prop({ enum: Notification_type })
  type?: Notification_type

  @Prop()
  entity_id?: Types.ObjectId
}

export const NotificationSchema = SchemaFactory.createForClass(Notification)
