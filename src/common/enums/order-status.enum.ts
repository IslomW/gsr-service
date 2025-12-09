export enum OrderStatus {
  ALL = 'all', // hammasi
  IN_CHINA_WAREHOUSE = 'in_china_warehouse', // Xitoydagi omborda
  READY_FOR_DEPARTURE = 'ready_for_departure', // Jo'natishga tayyor
  TO_CHINA_BORDER = 'to_china_border', // Xitoy chegarasiga ketdi
  IN_TRANSIT = 'in_transit', // Tranzit zonaga o'tdi (KZ, KG)
  TO_UZB_CUSTOMS = 'to_uzb_customs', // Tranzit zonadan UZB bojxona omborxonasiga yo'lga chiqdi
  IN_CUSTOMS = 'in_customs', // Yuk bojxona omborxonasiga yetib keldi va rasmiylashtiruv jarayoni boshlandi
  DELIVERED = 'delivered', // Bojxona rasmiylashtiruvi yakunlandi va yuk yetkazib berildi
}

export enum CustomsPayer {
  SENDER = 'sender',
  RECEIVER = 'receiver',
}
