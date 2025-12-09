import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export enum AppLanguages {
  UZ = 'uz',
  RU = 'ru',
}

export type ProfileDocument = HydratedDocument<Profile>

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class Profile {
  @Prop({ type: Types.ObjectId, ref: 'User' })
  user: Types.ObjectId

  @Prop({ enum: AppLanguages, default: AppLanguages.UZ })
  app_lang?: AppLanguages

  @Prop()
  first_name?: string

  @Prop()
  last_name?: string

  @Prop()
  birth_date?: Date

  @Prop()
  company_name?: string

  @Prop()
  avatar?: string

  @Prop({ default: false })
  is_deleted?: boolean

  @Prop()
  deleted_at?: Date
}

export const ProfileSchema = SchemaFactory.createForClass(Profile)
ProfileSchema.index({ user: 1 })
ProfileSchema.index({ updated_at: -1, created_at: -1 })
ProfileSchema.index({ is_deleted: -1 })
