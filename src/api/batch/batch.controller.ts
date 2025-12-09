import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { Response } from 'express'
import { ParseObjectIdPipe } from 'nestjs-object-id'

import { ExcelService } from 'src/services/excel.service'

import { Permission } from 'src/common/decarators/permission.decorator'
import { ResponseDTO } from 'src/common/decarators/response.decarator'
import { Action, Module } from 'src/common/enums/role.enum'
import { PermissionGuard } from 'src/common/guards/permission.guard'

import { TransactionService } from '../transaction/transaction.service'
import { WarehouseService } from '../warehouse/warehouse.service'
import { BatchService } from './batch.service'
import {
  CreateBatchDTO,
  UpdateBatchDTO,
  UpdateConfirmation,
} from './dto/create-batch.dto'
import {
  ResponseBatchDTO,
  ResponseBatchDetailsDTO,
} from './dto/response-batch.dto'

@UseGuards(PermissionGuard)
@ApiBearerAuth()
@ApiTags('Batch')
@Controller('/api/batches')
export class BatchController {
  constructor(
    private readonly batchService: BatchService,
    private readonly excelService: ExcelService,
    private readonly warehouseService: WarehouseService,
    private readonly transactionService: TransactionService,
  ) {}

  @Get('/yearly-report')
  @Permission(Module.STATISTICS, Action.CAN_VIEW)
  @ApiOperation({ summary: "All batches' report" })
  // @ResponseDTO(ResponseBatchDTO)
  async getReport() {
    const report = await this.batchService.getReport()

    return { data: report }
  }

  @Get('/counts')
  @Permission(Module.TRANSPORT, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get count of batchs by order status' })
  async getBatchCountsByStatus() {
    const counts = await this.batchService.getBatchCountsByOrderStatus()
    return { data: counts }
  }

  @Get('/archived')
  @Permission(Module.ARCHIVE, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get archived batches' })
  @ResponseDTO(ResponseBatchDTO, { isArray: true })
  async getArchived(@Query() query: Record<string, any>) {
    const { batches, pagination_info } =
      await this.batchService.getArchived(query)
    return { data: batches, pagination: pagination_info }
  }

  @Get('/new')
  @Permission(Module.TRANSPORT, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get only new batches' })
  @ResponseDTO(ResponseBatchDTO, { isArray: true })
  async getOnlyNewBatches() {
    const batches = await this.batchService.getOnlyNewBatches()

    return { data: batches }
  }

  @Get('/')
  @Permission(Module.TRANSPORT, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get all batches' })
  @ResponseDTO(ResponseBatchDTO, { isArray: true })
  async getAll(@Query() query: Record<string, any>) {
    const { pagination_info, batches } = await this.batchService.getAll(query)

    return { data: batches, pagination: pagination_info }
  }

  @Get('/cash-summary')
  @Permission(Module.CASH, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Cash summary' })
  // @ResponseDTO(ResponseBatchDTO)
  async getCashSummary(@Query() query: Record<string, any>) {
    const { batches, pagination_info } =
      await this.transactionService.getBatchCashSummary(query)

    return { data: batches, pagination_info }
  }

  @Get('/:id/export/invoice')
  @Permission(Module.TRANSPORT, Action.CAN_VIEW)
  async exportInvoice(@Param('id') id: string, @Res() res: Response) {
    await this.excelService.generateCombinedExcel(id, res)
  }

  @Get('/:id')
  @Permission(Module.TRANSPORT, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get batch by id with orders' })
  // @ResponseDTO(ResponseBatchDetailsDTO)
  async get(@Param('id') id: string, @Query('search') search?: string) {
    const batch = await this.batchService.get(id, false, search)

    if (!batch) {
      throw new NotFoundException('batch not found')
    }

    return { data: batch }
  }

  @Get('/:id/orders')
  @Permission(Module.TRANSPORT, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get all orders by batch id' })
  // @ResponseDTO(ResponseBatchDetailsDTO)
  async getAllOrders(
    @Param('id') id: string,
    @Query('search') search?: string,
  ) {
    const batch = await this.batchService.getAllOrders(id, false, search)

    if (!batch) {
      throw new NotFoundException('batch not found')
    }

    return { data: batch }
  }

  @Get('/:id/archived')
  @Permission(Module.ARCHIVE, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get archived batch by id' })
  @ResponseDTO(ResponseBatchDetailsDTO)
  async getArchivedBatch(@Param('id', ParseObjectIdPipe) id: string) {
    const batch = await this.batchService.get(id, true)

    if (!batch) {
      throw new NotFoundException()
    }

    return { data: batch }
  }

  @Post('/')
  @Permission(Module.TRANSPORT, Action.CAN_ADD)
  @ApiOperation({ summary: 'Create new batch' })
  @ResponseDTO(ResponseBatchDTO)
  async create(@Body() data: CreateBatchDTO) {
    const warehouse = await this.warehouseService.get(
      data.warehouse_id.toString(),
    )
    if (!warehouse) {
      throw new NotFoundException('Warehouse not found!')
    }

    const batch = await this.batchService.create(data)

    return { data: batch }
  }

  @Put('/:id')
  @Permission(Module.TRANSPORT, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Update batch by id' })
  @ResponseDTO(ResponseBatchDTO)
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() data: UpdateBatchDTO,
  ) {
    const batch = await this.batchService.update(id, data)

    return { data: batch }
  }

  @Put('/:id/confirm')
  @Permission(Module.TRANSPORT, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Update batch confirmation by id' })
  @ResponseDTO(ResponseBatchDTO)
  async updateConfirmation(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() data: UpdateConfirmation,
  ) {
    const batch = await this.batchService.updateConfirmation(id, data.is_ready)

    return { data: batch }
  }

  @Put('/:id/archive')
  @Permission(Module.ARCHIVE, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Archive batch by id' })
  @ResponseDTO(ResponseBatchDTO)
  async archiveBatch(@Param('id', ParseObjectIdPipe) id: string) {
    const batch = await this.batchService.archive(id)
    return { data: batch }
  }

  @Put('/:id/unarchive')
  @Permission(Module.ARCHIVE, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Unarchive batch by id' })
  @ResponseDTO(ResponseBatchDTO)
  async unarchivebatch(@Param('id', ParseObjectIdPipe) id: string) {
    const batch = await this.batchService.unarchive(id)
    return { data: batch }
  }

  @Delete('/:id')
  @Permission(Module.TRANSPORT, Action.CAN_DELETE)
  @ApiOperation({ summary: 'Delete batch by id' })
  @ResponseDTO(ResponseBatchDTO)
  async delete(@Param('id', ParseObjectIdPipe) id: string) {
    const batch = await this.batchService.delete(id)

    if (!batch) {
      throw new NotFoundException()
    }

    return { data: batch }
  }

  @Get('/:id/statistics')
  @Permission(Module.STATISTICS, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Batch statistics by id' })
  // @ResponseDTO(ResponseBatchDTO)
  async getStatistics(@Param('id', ParseObjectIdPipe) id: string) {
    const batch = await this.batchService.getBatchStatistics(id)

    if (!batch) {
      throw new NotFoundException()
    }

    return { data: batch }
  }

  @Get('/:id/report')
  @Permission(Module.STATISTICS, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Batch report by id' })
  // @ResponseDTO(ResponseBatchDTO)
  async getSingleBatchReport(@Param('id', ParseObjectIdPipe) id: string) {
    const batch = await this.batchService.getSingleBatchReport(id)

    if (!batch) {
      throw new NotFoundException()
    }

    return { data: batch }
  }

  @Get('/:id/export/stats')
  @Permission(Module.STATISTICS, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Cash info by batch id' })
  // @ResponseDTO(ResponseBatchDTO)
  async exportBatchStat(
    @Param('id', ParseObjectIdPipe) id: string,
    @Res() res: Response,
  ) {
    const batch = await this.transactionService.getCashInfo(id)

    if (!batch) {
      throw new NotFoundException()
    }

    await this.batchService.exportBatchStatistics(id, res)
  }

  @Get('/:id/cash-info')
  @Permission(Module.CASH, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Cash info by batch id' })
  // @ResponseDTO(ResponseBatchDTO)
  async getCashInfo(@Param('id', ParseObjectIdPipe) id: string) {
    const batch = await this.transactionService.getCashInfo(id)

    if (!batch) {
      throw new NotFoundException()
    }

    return { data: batch }
  }

  @Get('/:id/export/cash-info')
  @Permission(Module.CASH, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Cash info by batch id' })
  // @ResponseDTO(ResponseBatchDTO)
  async exportCashInfo(
    @Param('id', ParseObjectIdPipe) id: string,
    @Res() res: Response,
  ) {
    const batch = await this.transactionService.getCashInfo(id)

    if (!batch) {
      throw new NotFoundException()
    }

    await this.batchService.exportCashInfo(id, res)
  }
}
