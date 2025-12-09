import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type NotificationTokenDocument = HydratedDocument<NotificationToken>

@Schema({
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'notification-token',
})
export class NotificationToken {
  @Prop({ type: Types.ObjectId, ref: 'User' })
  user: Types.ObjectId

  @Prop()
  notification_token: string
}

export const NotificationTokenSchema =
  SchemaFactory.createForClass(NotificationToken)
