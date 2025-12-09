export enum BatchStatus {
  NEW = 'new',
  IN_CHINA_WAREHOUSE = 'in_china_warehouse',
  READY_FOR_DEPARTURE = 'ready_for_departure',
  TO_CHINA_BORDER = 'to_china_border',
  IN_TRANSIT = 'in_transit',
  TO_UZB_CUSTOMS = 'to_uzb_customs',
  IN_CUSTOMS = 'in_customs',
  DELIVERED = 'delivered',
}

export enum TransportType {
  AUTO = 'auto',
  CONTAINER = 'container',
  COLLAPSIBLE = 'collapsible',
}

export enum BatchType {
  PARTIAL = 'partial',
  FULL = 'full',
}
