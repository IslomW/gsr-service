import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export enum DeleteReason {
  NOT_USING = 'not_using',
  TOO_MANY_NOTIFICATIONS = 'too_many_notifications',
  TECHNICAL_ISSUES = 'technical_issues',
  OTHER = 'other',
}

export type UserDeletionReasonDocument = HydratedDocument<UserDeletionReason>

@Schema({
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'user-deletion-reasons',
})
export class UserDeletionReason {
  @Prop({ type: Types.ObjectId, ref: 'User', index: true })
  user: Types.ObjectId

  @Prop({ type: Types.ObjectId, ref: 'Profile', index: true })
  profile?: Types.ObjectId

  @Prop({ enum: DeleteReason })
  type: DeleteReason

  @Prop()
  body: string
}

export const UserDeletionReasonSchema =
  SchemaFactory.createForClass(UserDeletionReason)
