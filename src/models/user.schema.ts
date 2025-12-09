import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

import { Role } from 'src/common/enums/role.enum'
import { UserStatus } from 'src/common/enums/user-status.enum'

export type UserDocument = HydratedDocument<User>

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class User {
  @Prop({
    unique: true,
    sparse: true,
  })
  telegram_id?: string

  @Prop({ unique: true })
  user_id: string

  @Prop({ unique: true })
  phone_number: string

  @Prop()
  email?: string

  @Prop({ default: UserStatus.NOTVERIFIED, enum: UserStatus })
  status: UserStatus

  @Prop({ default: Role.USER, enum: Role })
  role: Role

  @Prop({ default: false })
  is_deleted: boolean

  @Prop()
  deleted_at?: Date

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  created_by?: Types.ObjectId

  @Prop({ default: Date.now })
  created_at: Date
}

export const UserSchema = SchemaFactory.createForClass(User)
UserSchema.index({ is_deleted: 1 })
