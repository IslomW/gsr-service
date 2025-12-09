import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'

import { OTP_EXPIRES_IN } from 'src/constants'

export type OTPDocument = HydratedDocument<OTP>

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class OTP {
  @Prop()
  code?: number

  @Prop()
  code_hash: string

  @Prop()
  phone_number?: string

  @Prop()
  email?: string
}

export const OTPSchema = SchemaFactory.createForClass(OTP)

OTPSchema.index({ created_at: 1 }, { expireAfterSeconds: OTP_EXPIRES_IN })
