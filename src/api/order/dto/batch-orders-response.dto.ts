import { Expose, Transform, Type } from 'class-transformer'

import { ResponseBatchExtraInfoDTO } from 'src/api/batch/dto/response-batch.dto'

class BatchInfoDTO {
  @Expose()
  @Transform(({ obj }) => obj?._id)
  _id: string

  @Expose()
  name: string

  @Expose()
  status: string

  @Expose()
  is_ready: boolean

  @Expose()
  @Transform(({ value, obj }) => {
    if (!value) return null

    const statuses_for_tomorrow = [
      'new',
      'in_china_warehouse',
      'to_china_border',
      'in_transit',
    ]

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const date = new Date(value)
    date.setHours(0, 0, 0, 0)

    if (date < today && statuses_for_tomorrow.includes(obj.status)) {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      tomorrow.setHours(0, 0, 0, 0)
      return tomorrow.toISOString()
    }

    return value
  })
  estimated_arrival_date: string

  @Expose()
  container_number: string

  @Expose()
  created_at: Date

  @Expose()
  @Type(() => ResponseBatchExtraInfoDTO)
  extra_info: ResponseBatchExtraInfoDTO
}

class BatchWithOrdersDTO {
  @Expose()
  @Type(() => BatchInfoDTO)
  batch: BatchInfoDTO

  @Expose()
  count: number

  @Expose()
  total_weight: number

  @Expose()
  total_capacity: number
}

export class BatchOrdersResponseDTO {
  @Expose()
  @Type(() => BatchWithOrdersDTO)
  with_batch: BatchWithOrdersDTO[]
}
