import { Expose, Transform, Type } from 'class-transformer'

import { ResponseAdminDTO } from 'src/api/admin/dto/response-admin.dto'
import { ProfileResponseDTO } from 'src/api/profile/dto/profile-response.dto'

export class UserResponseDTO {
  @Expose()
  @Transform(({ obj }) => obj?._id)
  _id: string

  @Expose()
  @Transform(({ obj }) => obj.phone_number)
  phone_number: string

  @Expose()
  status: string

  @Expose()
  user_id: string

  @Expose()
  @Type(() => ResponseAdminDTO)
  created_by: ResponseAdminDTO

  @Expose()
  @Type(() => ProfileResponseDTO)
  profile: ProfileResponseDTO

  @Expose()
  order_count: number

  @Expose()
  telegram_id: string
}
