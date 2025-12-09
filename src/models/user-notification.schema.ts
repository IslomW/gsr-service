import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type UserNotificationDocument = HydratedDocument<UserNotification>

@Schema({
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'user-notifications',
})
export class UserNotification {
  @Prop({ type: Types.ObjectId, ref: 'User', index: true })
  user: Types.ObjectId

  @Prop({ type: Types.ObjectId, ref: 'Notification' })
  notification: Types.ObjectId

  @Prop({ type: Types.ObjectId, ref: 'Order', index: true })
  order?: Types.ObjectId

  @Prop({ type: Boolean, default: false })
  is_read: boolean
}

export const UserNotificationSchema =
  SchemaFactory.createForClass(UserNotification)
