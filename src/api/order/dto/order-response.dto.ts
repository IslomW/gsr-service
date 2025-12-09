import { Expose, Transform, Type } from 'class-transformer'

import { ResponseWarehouseDTO } from 'src/api/warehouse/dto/response-warehouse.dto'

import { OrderStatus } from 'src/common/enums/order-status.enum'

export class UserDataResponseDTO {
  @Expose()
  @Transform(({ obj }) => obj._id)
  _id: string

  @Expose()
  phone_number: string

  @Expose()
  user_id: string

  @Expose()
  status: string

  @Expose()
  first_name: string

  @Expose()
  last_name: string
}

export class StatusHistoryResponseDTO {
  @Expose()
  status: OrderStatus

  @Expose()
  date: Date
}

export class OrderResponseDTO {
  @Expose()
  @Transform(({ obj }) => obj?._id)
  _id: string

  @Expose()
  description: string

  @Expose()
  order_id: number

  @Expose()
  status: OrderStatus

  @Expose()
  @Type(() => StatusHistoryResponseDTO)
  status_history: StatusHistoryResponseDTO[]

  @Expose()
  status_updated_at: Date

  @Expose()
  box_count: number

  @Expose()
  order_volume: number

  @Expose()
  order_date: string

  @Expose()
  order_type: string

  @Expose()
  total_cost: number

  @Expose()
  total_gross_weight: number

  @Expose()
  images: string[]

  @Expose()
  @Type(() => UserDataResponseDTO)
  user: UserDataResponseDTO

  @Expose()
  @Type(() => ResponseWarehouseDTO)
  warehouse: ResponseWarehouseDTO

  // @Expose()
  // @Transform(({ obj }) => obj.batch?.name || null)
  // batch: string

  // @Expose()
  // @Transform(({ obj }) => obj.batch?.container_number || null)
  // container_number: string

  // @Expose()
  // @Transform(({ obj }) => {
  //   const estimated_arrival_date = obj.batch?.estimated_arrival_date
  //   if (!estimated_arrival_date) return null

  //   return estimated_arrival_date
  // })
  // estimated_arrival_date: Date

  @Expose()
  is_archived: boolean

  @Expose()
  transit_zone: string

  @Expose()
  total_count: number

  @Expose()
  parent_order: string

  @Expose()
  is_partial_order: boolean

  @Expose()
  note: string

  @Expose()
  customs_paid_by: string

  @Expose()
  created_at: string
}

export class OrderStatusCountDTO {
  @Expose()
  all: number

  @Expose()
  pending: number

  @Expose()
  in_china_warehouse: number

  @Expose()
  to_china_border: number

  @Expose()
  in_transit: number

  @Expose()
  to_uzb_customs: number

  @Expose()
  in_customs: number

  @Expose()
  delivered: number
}

export class OrderCountResponseDTO {
  @Expose()
  total: number

  @Expose()
  active: number
}
