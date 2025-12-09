import { Expose, Transform, Type } from 'class-transformer'

class NotificationTextDTO {
  @Expose()
  uz: string

  @Expose()
  ru: string
}

export class NotificationResponseDTO {
  @Expose()
  @Transform(({ obj }) => obj?._id)
  _id: string

  @Expose()
  @Type(() => NotificationTextDTO)
  title: NotificationTextDTO

  @Expose()
  @Type(() => NotificationTextDTO)
  body: NotificationTextDTO

  @Expose()
  read: boolean

  @Expose()
  @Type(() => NotificationTextDTO)
  image: NotificationTextDTO

  @Expose()
  type?: string

  @Expose()
  @Transform(({ obj }) => obj.entity_id)
  entity_id: string

  @Expose()
  @Transform((params) => params.obj.created_at)
  date: string

  @Expose()
  @Transform((params) => params.obj.updated_at)
  updated_at: string
}
