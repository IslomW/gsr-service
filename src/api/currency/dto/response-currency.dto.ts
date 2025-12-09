import { Expose, Transform } from 'class-transformer'

export class ResponseCurrencyDTO {
  @Expose()
  @Transform(({ obj }) => obj._id?.toString())
  _id: string

  @Expose()
  name: string

  @Expose()
  code: string

  @Expose()
  rate_to_uzs: number

  @Expose()
  created_at: Date

  @Expose()
  updated_at: Date
}
