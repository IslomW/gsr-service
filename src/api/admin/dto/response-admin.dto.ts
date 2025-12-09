import { Expose, Transform, TransformFnParams } from 'class-transformer'

export class ResponseAdminDTO {
  @Expose()
  @Transform(({ obj }: TransformFnParams) => obj._id)
  _id: string

  @Expose()
  first_name: string

  @Expose()
  last_name: string

  @Expose()
  father_name: string

  @Expose()
  dob: string

  @Expose()
  phone?: string

  @Expose()
  role?: string

  @Expose()
  last_login_time: string

  @Expose()
  @Transform(({ obj }: TransformFnParams) => obj.warehouse)
  warehouse?: string
}
