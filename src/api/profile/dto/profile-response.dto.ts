import { Expose, Transform, Type } from 'class-transformer'

import { UserResponseDTO } from 'src/api/user/dto/user-response.dto'

export class ProfileResponseDTO {
  @Expose()
  @Transform(({ obj }) => obj?._id)
  _id: string

  @Expose()
  first_name: string

  @Expose()
  last_name: string

  @Expose()
  app_lang: string

  @Expose()
  birth_date?: Date

  @Expose()
  company_name?: string

  @Expose()
  avatar: string

  @Expose()
  @Type(() => UserResponseDTO)
  user: UserResponseDTO
}
