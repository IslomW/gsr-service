import { Expose, Transform } from 'class-transformer'

export class ResponseWarehouseDTO {
  @Expose()
  @Transform(({ obj }) => obj._id?.toString())
  _id: string

  @Expose()
  receiver: string

  @Expose()
  short_name: string

  @Expose()
  phone_number: string

  @Expose()
  recieving_date: string

  @Expose()
  store_address: string

  @Expose()
  wechat_id: string
}
