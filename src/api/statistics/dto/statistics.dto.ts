import { ApiProperty } from '@nestjs/swagger'
import { Transform, Type } from 'class-transformer'
import { IsDateString, IsOptional } from 'class-validator'

export class TransitTimeByWarehouseDTO {
  @ApiProperty()
  warehouseId: string

  @ApiProperty()
  averageTransitTime: number

  @ApiProperty()
  orderCount: number

  @ApiProperty()
  warehouseName: string
}

export class StatusTransitionTimesDTO {
  @ApiProperty()
  from_in_china_warehouse_to_to_china_border: number

  @ApiProperty()
  from_to_china_border_to_in_transit: number

  @ApiProperty()
  from_in_transit_to_to_uzb_customs: number

  @ApiProperty()
  from_to_uzb_customs_to_in_customs: number

  @ApiProperty()
  from_in_customs_to_delivered: number
}

export class DateRangeQueryDTO {
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  startDate?: Date

  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  endDate?: Date
}

// Order Statistics DTOs
export class OrderGrowthDTO {
  @ApiProperty()
  year: number

  @ApiProperty()
  month: number

  @ApiProperty()
  count: number
}

export class OrderStatisticsDTO {
  @ApiProperty()
  total_orders: number

  @ApiProperty()
  daily_orders: number

  @ApiProperty()
  weekly_orders: number

  @ApiProperty()
  monthly_orders: number

  @ApiProperty()
  yearly_orders: number

  @ApiProperty()
  completed_orders: number

  @ApiProperty()
  inTransit_orders: number

  @ApiProperty()
  stuck_in_transit_orders: number

  @ApiProperty({ type: [OrderGrowthDTO] })
  @Type(() => OrderGrowthDTO)
  order_growth_by_month: OrderGrowthDTO[]
}

export class OrderStatisticsResponseDTO {
  @ApiProperty({ type: OrderStatisticsDTO })
  @Type(() => OrderStatisticsDTO)
  data: OrderStatisticsDTO
}

// Financial Statistics DTOs
export class MonthlyRevenueDTO {
  @ApiProperty()
  total: number

  @ApiProperty()
  year: number

  @ApiProperty()
  month: number
}
export class RevenueDTO {
  @ApiProperty({ type: [MonthlyRevenueDTO] })
  @Type(() => MonthlyRevenueDTO)
  monthly: MonthlyRevenueDTO[]

  @ApiProperty()
  yearly: number
}

export class ExpensesDTO {
  @ApiProperty()
  transportCosts: number

  @ApiProperty()
  borderCosts: number

  @ApiProperty()
  warehouseCosts: number

  @ApiProperty()
  documentsCosts: number

  @ApiProperty({ description: 'Total cost of orders in batches' })
  orderCosts: number

  @ApiProperty({ description: 'Sum of all expenses' })
  totalExpenses: number
}

export class TopCustomerDTO {
  @ApiProperty()
  userId: string

  @ApiProperty()
  totalSpent: number

  @ApiProperty()
  user_id: string

  @ApiProperty()
  phone: string

  @ApiProperty()
  firstName: string

  @ApiProperty()
  lastName: string

  @ApiProperty()
  companyName: string
}

export class FinancialStatisticsDTO {
  @ApiProperty({ type: RevenueDTO })
  @Type(() => RevenueDTO)
  revenue: RevenueDTO

  @ApiProperty()
  average_order_cost: number

  @ApiProperty({ type: [TopCustomerDTO] })
  @Type(() => TopCustomerDTO)
  top_customers: TopCustomerDTO[]

  @ApiProperty({ type: ExpensesDTO })
  @Type(() => ExpensesDTO)
  expenses: ExpensesDTO

  @ApiProperty()
  net_profit: number
}

export class FinancialStatisticsResponseDTO {
  @ApiProperty({ type: FinancialStatisticsDTO })
  @Type(() => FinancialStatisticsDTO)
  data: FinancialStatisticsDTO
}

// Customer Statistics DTOs
export class CustomerStatDTO {
  @ApiProperty()
  userId: string

  @ApiProperty()
  orderCount: number

  @ApiProperty()
  totalSpent: number

  @ApiProperty()
  total_revenue: number

  @ApiProperty()
  user_id: string

  @ApiProperty()
  phone: string

  @ApiProperty()
  firstName: string

  @ApiProperty()
  lastName: string

  @ApiProperty()
  companyName: string
}

export class CustomerStatisticsDTO {
  @ApiProperty()
  active_customers: number

  @ApiProperty()
  new_customers_this_month: number

  @ApiProperty()
  repeat_customers_percentage: number

  @ApiProperty({ type: [CustomerStatDTO] })
  @Type(() => CustomerStatDTO)
  customer_stats: CustomerStatDTO[]
}

export class CustomerStatisticsResponseDTO {
  @ApiProperty({ type: CustomerStatisticsDTO })
  @Type(() => CustomerStatisticsDTO)
  data: CustomerStatisticsDTO
}

// Warehouse Statistics DTOs
export class CurrentInventoryDTO {
  @ApiProperty()
  count: number

  @ApiProperty()
  totalVolume: number

  @ApiProperty()
  totalWeight: number
}

export class AgingAnalysisDTO {
  @ApiProperty()
  less_than30_days: number

  @ApiProperty()
  between30_and60_days: number

  @ApiProperty()
  between60_and90_days: number

  @ApiProperty()
  more_than90_days: number
}

export class WarehouseInventoryDTO {
  @ApiProperty()
  warehouseId: string

  @ApiProperty()
  count: number

  @ApiProperty()
  totalVolume: number

  @ApiProperty()
  totalWeight: number

  @ApiProperty()
  name: string

  @ApiProperty()
  address: string

  @ApiProperty()
  incoming_shipments: number

  @ApiProperty()
  outgoing_shipments: number

  @ApiProperty({ type: AgingAnalysisDTO })
  @Type(() => AgingAnalysisDTO)
  aging_analysis: AgingAnalysisDTO
}

export class WarehousePerformanceDTO {
  @ApiProperty()
  _id: string

  @ApiProperty()
  count: number

  @ApiProperty()
  totalVolume: number

  @ApiProperty()
  totalWeight: number

  @ApiProperty()
  totalCost: number
}

export class WarehouseStatisticsDTO {
  @ApiProperty()
  incoming_shipments: number

  @ApiProperty()
  outgoing_shipments: number

  @ApiProperty({ type: CurrentInventoryDTO })
  @Type(() => CurrentInventoryDTO)
  current_inventory: CurrentInventoryDTO

  @ApiProperty({ type: AgingAnalysisDTO })
  @Type(() => AgingAnalysisDTO)
  aging_analysis: AgingAnalysisDTO

  @ApiProperty({ type: [WarehouseInventoryDTO] })
  @Type(() => WarehouseInventoryDTO)
  warehouse_inventory: WarehouseInventoryDTO[]
}

export class WarehouseStatisticsResponseDTO {
  @ApiProperty({ type: WarehouseStatisticsDTO })
  @Type(() => WarehouseStatisticsDTO)
  data: WarehouseStatisticsDTO
}

// Delivery Time Statistics DTOs
export class DeliveryStatsDTO {
  @ApiProperty()
  totalDeliveries: number

  @ApiProperty()
  onTimeDeliveries: number

  @ApiProperty()
  averageTransitTime: number

  @ApiProperty()
  onTimePercentage: number
}

export class DelayedOrdersByTransitZoneDTO {
  @ApiProperty()
  transitZone: string

  @ApiProperty()
  count: number
}

export class DeliveryTimeStatisticsDTO {
  @ApiProperty({ type: DeliveryStatsDTO })
  @Type(() => DeliveryStatsDTO)
  deliveryStats: DeliveryStatsDTO

  @ApiProperty({ type: [DelayedOrdersByTransitZoneDTO] })
  @Type(() => DelayedOrdersByTransitZoneDTO)
  delayedOrdersByTransitZone: DelayedOrdersByTransitZoneDTO[]

  @ApiProperty({ type: [TransitTimeByWarehouseDTO] })
  @Type(() => TransitTimeByWarehouseDTO)
  transitTimeByWarehouse: TransitTimeByWarehouseDTO[]

  @ApiProperty({ type: [StatusTransitionTimesDTO] })
  @Type(() => StatusTransitionTimesDTO)
  statusTransitionTimes: StatusTransitionTimesDTO[]
}

export class DeliveryTimeStatisticsResponseDTO {
  @ApiProperty({ type: DeliveryTimeStatisticsDTO })
  @Type(() => DeliveryTimeStatisticsDTO)
  data: DeliveryTimeStatisticsDTO
}

// Employee Activity Statistics DTOs
export class ClientDTO {
  @ApiProperty()
  _id: string

  @ApiProperty()
  user_id: string

  @ApiProperty()
  phone_number: string

  @ApiProperty()
  created_at: Date

  @ApiProperty()
  order_count: number
}

export class ManagerClientStatDTO {
  @ApiProperty()
  _id: string

  @ApiProperty()
  first_name: string

  @ApiProperty()
  last_name: string

  @ApiProperty()
  clientCount: number

  @ApiProperty()
  total_orders_by_clients: number

  @ApiProperty({ type: [ClientDTO] })
  @Type(() => ClientDTO)
  clients: ClientDTO[]
}

export class EmployeeActivityStatisticsDTO {
  @ApiProperty({ type: [ManagerClientStatDTO] })
  @Type(() => ManagerClientStatDTO)
  managerClientStats: ManagerClientStatDTO[]
}

export class EmployeeActivityStatisticsResponseDTO {
  @ApiProperty({ type: EmployeeActivityStatisticsDTO })
  @Type(() => EmployeeActivityStatisticsDTO)
  data: EmployeeActivityStatisticsDTO
}
