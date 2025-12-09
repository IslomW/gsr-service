import { Expose, Transform } from 'class-transformer'

export class ResponseTransactionDTO {
  @Expose()
  @Transform(({ obj }) => obj._id.toString())
  _id: string

  @Expose()
  @Transform(({ obj }) => obj.batch.toString())
  batch: string

  @Expose()
  @Transform(({ obj }) => obj.user._id.toString())
  user: string

  @Expose()
  amount: number

  @Expose()
  currency: string

  @Expose()
  date?: Date

  @Expose()
  received_by?: string

  @Expose()
  payment_method?: string

  @Expose()
  @Transform(({ obj }) => obj.createdAt)
  createdAt?: Date

  @Expose()
  @Transform(({ obj }) => obj.updatedAt)
  updatedAt?: Date
}
