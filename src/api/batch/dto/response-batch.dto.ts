import { Expose, Transform, Type } from 'class-transformer'

import { OrderResponseDTO } from 'src/api/order/dto/order-response.dto'

export class ResponseBatchDTO {
  @Expose()
  @Transform(({ obj }) => obj._id?.toString())
  _id: string

  @Expose()
  @Transform(({ obj }) => obj.warehouse_id?.toString())
  warehouse_id: string

  @Expose()
  name: string

  @Expose()
  status: string

  @Expose()
  is_ready: boolean

  @Expose()
  transport_type: string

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
  created_time: Date

  @Expose()
  updated_at: Date

  @Expose()
  upload_at: Date

  @Expose()
  batch_type: string
}

export class ResponseBatchExtraInfoDTO {
  @Expose()
  invoice_number: string

  @Expose()
  invoiced_date: string

  @Expose()
  transportation_costs: number

  @Expose()
  transport_cost_in_cny: number

  @Expose()
  transport_cost_in_usd: number

  @Expose()
  border_cost: number

  @Expose()
  warehouse_cost: number

  @Expose()
  documents_cost: number
}

export class ResponseBatchDetailsDTO {
  @Expose()
  @Transform(({ obj }) => obj._id)
  _id: string

  @Expose()
  name: string

  @Expose()
  container_number: string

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
  status: string

  @Expose()
  @Type(() => OrderResponseDTO)
  orders: OrderResponseDTO[]

  @Expose()
  totals: {
    total_weight: number
    total_capacity: number
  }

  @Expose()
  created_time: Date

  @Expose()
  @Type(() => ResponseBatchExtraInfoDTO)
  extra_info: ResponseBatchExtraInfoDTO
}
