import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

import { Role } from 'src/common/enums/role.enum'

export type AdminDocument = HydratedDocument<Admin>

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class Admin {
  @Prop()
  first_name: string

  @Prop()
  last_name: string

  @Prop()
  father_name: string

  @Prop()
  dob: Date

  @Prop()
  phone: string

  @Prop()
  password: string

  @Prop({ default: false })
  is_deleted?: boolean

  @Prop()
  deleted_at?: Date

  @Prop()
  last_login_time?: Date

  @Prop({ default: Role.ADMIN, enum: Role })
  role?: Role = Role.ADMIN

  @Prop({ type: Types.ObjectId, ref: 'Warehouse' })
  warehouse?: Types.ObjectId
}

export const AdminSchema = SchemaFactory.createForClass(Admin)
