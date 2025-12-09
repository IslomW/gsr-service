import { BatchStatus } from '../enums/batch.enum'
import { OrderStatus } from '../enums/order-status.enum'

export function mapOrderStatusToBatchStatus(
  orderStatus: OrderStatus,
): BatchStatus {
  switch (orderStatus) {
    case OrderStatus.IN_CHINA_WAREHOUSE:
      return BatchStatus.IN_CHINA_WAREHOUSE
    case OrderStatus.READY_FOR_DEPARTURE:
      return BatchStatus.READY_FOR_DEPARTURE
    case OrderStatus.TO_CHINA_BORDER:
      return BatchStatus.TO_CHINA_BORDER
    case OrderStatus.IN_TRANSIT:
      return BatchStatus.IN_TRANSIT
    case OrderStatus.TO_UZB_CUSTOMS:
      return BatchStatus.TO_UZB_CUSTOMS
    case OrderStatus.IN_CUSTOMS:
      return BatchStatus.IN_CUSTOMS
    case OrderStatus.DELIVERED:
      return BatchStatus.DELIVERED
    default:
      return BatchStatus.NEW
  }
}
