import { OrderStatus } from '../enums/order-status.enum'

export function statusToUzbek(status: OrderStatus): string {
  switch (status) {
    case OrderStatus.ALL:
      return 'Barchasi'
    case OrderStatus.IN_CHINA_WAREHOUSE:
      return 'Xitoy omborida'
    case OrderStatus.TO_CHINA_BORDER:
      return 'Xitoy chegarasiga yo’lda'
    case OrderStatus.IN_TRANSIT:
      return 'Tranzitda'
    case OrderStatus.TO_UZB_CUSTOMS:
      return 'UZB bojxona ombori yo‘lida'
    case OrderStatus.IN_CUSTOMS:
      return 'Rasmiylashtiruv jarayonida'
    case OrderStatus.DELIVERED:
      return 'Yetkazib berildi'
    default:
      return "Noma'lum holat"
  }
}
