import { Controller, Get, Query } from '@nestjs/common'
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger'

import { StatisticsValidationService } from 'src/services/date.validation.service'

import { Roles } from 'src/common/decarators/role.decarator'
import { Role } from 'src/common/enums/role.enum'

import {
  CustomerStatisticsResponseDTO,
  DeliveryTimeStatisticsResponseDTO,
  EmployeeActivityStatisticsResponseDTO,
  FinancialStatisticsResponseDTO,
  OrderStatisticsResponseDTO,
  WarehouseStatisticsResponseDTO,
} from './dto/statistics.dto'
import { StatisticsService } from './statistics.service'

@ApiTags('Statistics')
@Controller('/api/statistics')
@Roles(Role.SUPERADMIN, Role.ADMIN)
export class StatisticsController {
  constructor(
    private readonly statisticsService: StatisticsService,
    private readonly validationService: StatisticsValidationService,
  ) {}

  @Get('/orders')
  @ApiOperation({ summary: 'Get order statistics' })
  @ApiResponse({
    status: 200,
    description: 'Returns order statistics',
    type: OrderStatisticsResponseDTO,
  })
  async getOrderStatistics(@Query('year') year?: string) {
    const data = await this.statisticsService.getOrderStatistics(year)
    return { data }
  }

  @Get('/financial')
  @ApiOperation({ summary: 'Get financial statistics' })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Start date (YYYY-MM-DD or ISO string)',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'End date (YYYY-MM-DD or ISO string)',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns financial statistics',
    type: FinancialStatisticsResponseDTO,
  })
  async getFinancialStatistics(
    @Query('startDate') startDate?: Date,
    @Query('endDate') endDate?: Date,
  ) {
    const data = await this.statisticsService.getFinancialStatistics(
      startDate,
      endDate,
    )
    return { data }
  }

  @Get('/customers')
  @ApiOperation({ summary: 'Get customer statistics' })
  @ApiResponse({
    status: 200,
    description: 'Returns customer statistics',
    type: CustomerStatisticsResponseDTO,
  })
  async getCustomerStatistics(
    @Query('startDate') startDate?: Date,
    @Query('endDate') endDate?: Date,
  ) {
    const { startDate: parsed_start_date, endDate: parsed_end_date } =
      this.validationService.validateAndParseDates(startDate, endDate)
    const data = await this.statisticsService.getCustomerStatistics(
      parsed_start_date,
      parsed_end_date,
    )
    return { data }
  }

  @Get('/warehouse')
  @ApiOperation({ summary: 'Get warehouse statistics' })
  @ApiResponse({
    status: 200,
    description: 'Returns warehouse statistics',
    type: WarehouseStatisticsResponseDTO,
  })
  async getWarehouseStatistics(
    @Query('warehouseId') warehouseId?: string,
    @Query('startDate') startDate?: Date,
    @Query('endDate') endDate?: Date,
  ) {
    const { startDate: parsed_start_date, endDate: parsed_end_date } =
      this.validationService.validateAndParseDates(startDate, endDate)
    const data = await this.statisticsService.getWarehouseStatistics(
      warehouseId,
      parsed_start_date,
      parsed_end_date,
    )
    return { data }
  }

  @Get('/delivery-time')
  @ApiOperation({ summary: 'Get delivery time statistics' })
  @ApiResponse({
    status: 200,
    description: 'Returns delivery time statistics',
    type: DeliveryTimeStatisticsResponseDTO,
  })
  async getDeliveryTimeStatistics(
    @Query('startDate') startDate?: Date,
    @Query('endDate') endDate?: Date,
  ) {
    const { startDate: parsed_start_date, endDate: parsed_end_date } =
      this.validationService.validateAndParseDates(startDate, endDate)
    const data = await this.statisticsService.getDeliveryTimeStatistics(
      parsed_start_date,
      parsed_end_date,
    )
    return { data }
  }

  @Get('/employee-activity')
  @ApiOperation({ summary: 'Get employee activity statistics' })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Start date (YYYY-MM-DD or ISO string)',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'End date (YYYY-MM-DD or ISO string)',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns employee activity statistics',
    type: EmployeeActivityStatisticsResponseDTO,
  })
  async getEmployeeActivityStatistics(
    @Query('startDate') startDate?: Date,
    @Query('endDate') endDate?: Date,
  ) {
    const data = await this.statisticsService.getEmployeeActivityStatistics(
      startDate,
      endDate,
    )
    return { data }
  }
}
