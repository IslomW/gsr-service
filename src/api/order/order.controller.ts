import {
  BadRequestException,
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
import { Types } from 'mongoose'
import { ParseObjectIdPipe } from 'nestjs-object-id'

import { OrderDocument } from 'src/models/order.schema'
import { UserDocument } from 'src/models/user.schema'

import { Permission } from 'src/common/decarators/permission.decorator'
import { ResponseDTO } from 'src/common/decarators/response.decarator'
import { User } from 'src/common/decarators/user.decarator'
import { BatchStatus } from 'src/common/enums/batch.enum'
import { OrderStatus } from 'src/common/enums/order-status.enum'
import { Action, Module } from 'src/common/enums/role.enum'
import { PermissionGuard } from 'src/common/guards/permission.guard'
import { mapOrderStatusToBatchStatus } from 'src/common/utils/status-mapper'

import { BatchService } from '../batch/batch.service'
import { UserService } from '../user/user.service'
import { BatchOrdersResponseDTO } from './dto/batch-orders-response.dto'
import { CreateOrderDTO } from './dto/create-order.dto'
import { OrderQueryDTO } from './dto/order-query.dto'
import { OrderResponseDTO, OrderStatusCountDTO } from './dto/order-response.dto'
import { CreatePartialShipmentDTO } from './dto/partial-shipment.dto'
import { TransitZoneSDTO, UpdateOrderDTO } from './dto/update-order.dto'
import { OrderService } from './order.service'

@UseGuards(PermissionGuard)
@ApiBearerAuth()
@ApiTags('Orders')
@Controller('api/orders')
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly batchService: BatchService,
    private readonly userService: UserService,
  ) {}

  @Get('/export')
  @Permission(Module.ORDER, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Export orders to Excel' })
  async exportToExcel(@Query() query: OrderQueryDTO, @Res() res: Response) {
    await this.orderService.exportWarehouseOrdersToExcel(query, res)
  }

  @Get('/count')
  @Permission(Module.ORDER, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get order status counts ' })
  @ResponseDTO(OrderStatusCountDTO)
  async getOrderCounts() {
    const orders_counts = await this.orderService.getOrderStatusCounts()

    return { data: orders_counts }
  }

  @Get('/my-count')
  @ApiOperation({ summary: 'Get order status counts for current user' })
  async getOrderCountsMyCount(@User() user: UserDocument) {
    const orders_counts = await this.orderService.getOrderStatusCounts(user._id)

    return { data: orders_counts }
  }

  @Get('/my')
  @ApiOperation({ summary: 'Get my orders' })
  @ResponseDTO(OrderResponseDTO, { isArray: true })
  async getMyOrders(@User() user: UserDocument, @Query() query: OrderQueryDTO) {
    const my_query = { ...query, user: user._id.toString() }

    const { data, pagination } = await this.orderService.getAll(my_query, false)

    return { data, pagination }
  }

  @Get('/my/:id')
  @ResponseDTO(OrderResponseDTO)
  @ApiOperation({ summary: "Get user's order by id" })
  async getOne(@Param('id', ParseObjectIdPipe) id: string) {
    const order = await this.orderService.get(id)

    if (!order) {
      throw new NotFoundException()
    }

    return { data: order }
  }

  @Get('/archived')
  @Permission(Module.ARCHIVE, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get archived orders' })
  @ResponseDTO(OrderResponseDTO, { isArray: true })
  async getAllArchived(@Query() query: OrderQueryDTO) {
    const { data, pagination, totals } = await this.orderService.getAll(
      query,
      true,
    )

    return { data, pagination, totals }
  }

  @Get('by-batch')
  @Permission(Module.ORDER, Action.CAN_VIEW)
  @ResponseDTO(BatchOrdersResponseDTO, { isArray: true })
  @ApiOperation({ summary: 'Get orders by batch' })
  async getOrdersByBatch(@Query() query: OrderQueryDTO) {
    const data = await this.orderService.getOrdersByBatch(query)

    return { data }
  }

  @Get('/without-batch')
  @Permission(Module.ORDER, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get orders without batch' })
  @ResponseDTO(OrderResponseDTO, { isArray: true })
  async getOrdersWithoutBatch(@Query() query?: OrderQueryDTO) {
    const { data, pagination, totals } =
      await this.orderService.getOrdersWithoutBatch(
        query.status,
        +query.page,
        +query.limit,
        query.search,
      )

    return { data, pagination, totals }
  }

  @Get('/')
  @Permission(Module.ORDER, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get all orders' })
  @ResponseDTO(OrderResponseDTO, { isArray: true })
  async getAll(@Query() query: OrderQueryDTO) {
    const { data, pagination, totals } = await this.orderService.getAll(
      query,
      false,
    )

    return { data, pagination, totals }
  }

  @Get('/count/:user_id')
  @Permission(Module.ORDER, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get order count for user' })
  async getUserOrderCount(
    @Param('user_id', ParseObjectIdPipe) user_id: string,
  ) {
    const result = await this.orderService.getUserOrderCounts(user_id)

    return { data: result }
  }

  @Get('/user/:user_id/orders')
  @ApiOperation({ summary: 'Get user orders' })
  @ResponseDTO(OrderResponseDTO, { isArray: true })
  async getUserOrders(
    @Param('user_id', ParseObjectIdPipe) user_id: string,
    @Query() query: Record<string, any>,
  ) {
    const { data } = await this.orderService.getUserOrders(user_id, query)
    return { data }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by id' })
  async get(@Param('id', ParseObjectIdPipe) id: string) {
    const order = await this.orderService.get(id)

    if (!order) {
      throw new NotFoundException()
    }

    return { data: order }
  }

  @Post('/')
  @Permission(Module.ORDER, Action.CAN_ADD)
  @ApiOperation({ summary: 'Create order' })
  async create(@Body() body: CreateOrderDTO) {
    const order: OrderDocument = await this.orderService.create({
      ...body,
      warehouse: body.warehouse,
    })

    if (body.batch) {
      await this.batchService.addOrder(body.batch, order._id)
    }

    return { data: order }
  }

  @Post(':id/partial-order')
  @Permission(Module.ORDER, Action.CAN_ADD)
  @ApiOperation({ summary: 'Create partial shipment' })
  async createPartialShipment(
    @Param('id', new ParseObjectIdPipe()) order_id: string,
    @Body() body: CreatePartialShipmentDTO,
  ) {
    const order = await this.orderService.get(order_id)

    if (!order) {
      throw new NotFoundException('Order not found')
    }

    if (body.box_count > order.box_count) {
      throw new BadRequestException(
        'Partial shipment quantities cannot exceed original order',
      )
    }

    const result = await this.orderService.createPartialShipment(order_id, body)

    return {
      data: result,
    }
  }

  @Put(':id')
  @Permission(Module.ORDER, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Update order' })
  async update(@Param('id') id: string, @Body() body: UpdateOrderDTO) {
    const order = await this.orderService.get(id)
    if (!order) {
      throw new NotFoundException('Order not found')
    }

    if (body.user && !(await this.userService.getById(body.user.toString()))) {
      throw new NotFoundException('User not found')
    }

    const result = await this.orderService.update(id, body)

    if (body.batch) {
      await this.batchService.addOrder(body.batch, result._id)
      await this.batchService.changeBatchStatus(
        body.batch.toString(),
        mapOrderStatusToBatchStatus(result.status),
      )
    }

    return { data: result }
  }

  @Put(':id/archive')
  @Permission(Module.ARCHIVE, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Archive order' })
  async archive(@Param('id') id: string) {
    const order = await this.orderService.archiveOrUnarchiveOrder(id, true)

    return { data: order }
  }

  @Put(':id/unarchive')
  @Permission(Module.ARCHIVE, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Unarchive order' })
  async unarchive(@Param('id') id: string) {
    const order = await this.orderService.archiveOrUnarchiveOrder(id, false)

    return { data: order }
  }

  @Put(':id/status/:user_id')
  @Permission(Module.ORDER, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Update order status' })
  async updateStatus(
    @Param('id') id: string,
    @Param('user_id') user_id: string,
    @Body() body: UpdateOrderDTO,
  ) {
    const existing_order = await this.orderService.get(id)

    if (!existing_order) {
      throw new NotFoundException('Order not found')
    }

    if (
      existing_order.status === OrderStatus.TO_UZB_CUSTOMS &&
      body.status === OrderStatus.DELIVERED
    ) {
      await this.orderService.changeOrderBatch(
        id,
        existing_order.old_batch.toString(),
      )

      // Add the order to the  batch
      await this.batchService.addOrder(
        existing_order.old_batch,
        new Types.ObjectId(id),
      )
    }

    // Remove the order from the batch
    if (
      body.status === OrderStatus.IN_CUSTOMS &&
      existing_order.status === OrderStatus.DELIVERED
    ) {
      await this.orderService.removeBatchFromOrder(
        existing_order.batch.toString(),
        id,
      )

      await this.orderService.changeOrderBatchTOld(
        id,
        existing_order.batch.toString(),
      )
    }

    const order = await this.orderService.updateStatus(id, body, user_id)

    if (body.batch) {
      await this.batchService.addOrder(body.batch, order._id)
      await this.batchService.changeBatchStatus(
        body.batch.toString(),
        mapOrderStatusToBatchStatus(order.status),
      )
    }

    return { data: order }
  }

  @Put('/:batch_id/order_status/:status')
  @Permission(Module.ORDER, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Change order status based on batch' })
  async changeOrderStatusBasedOnbatch(
    @Param('batch_id') batch_id: string,
    @Param('status') status: BatchStatus,
    @Body() body: TransitZoneSDTO,
  ) {
    const batch = await this.batchService.changeBatchStatus(batch_id, status)

    if (!batch) {
      throw new NotFoundException('batch not found')
    }

    if (body.invoice_number && body.invoiced_date) {
      await this.batchService.update(batch_id, {
        extra_info: {
          invoice_number: body.invoice_number,
          invoiced_date: body.invoiced_date,
        },
      })
    }

    const order = await this.orderService.changeOrderStatusBasedOnBatch(
      batch_id,
      status,
      body.transit_zone,
    )

    if (status === BatchStatus.TO_UZB_CUSTOMS) {
      if (batch?.estimated_arrival_date) {
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        const date = new Date(batch.estimated_arrival_date)
        date.setHours(0, 0, 0, 0)

        if (date < today) {
          const tomorrow = new Date()
          tomorrow.setDate(tomorrow.getDate() + 1)
          tomorrow.setHours(0, 0, 0, 0)
          await this.batchService.changeBatchEstimatedArrivalDate(
            batch_id,
            tomorrow,
          )
        }
      }
    }

    return { data: order }
  }

  @Put(':id/batch/:batch_id')
  @Permission(Module.ORDER, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Assign batch to order' })
  async assignBatch(
    @Param('id') id: string,
    @Param('batch_id') batch_id: string,
  ) {
    const order = await this.orderService.changeOrderBatch(id, batch_id)

    // Add the order to the batch
    this.batchService.addOrder(new Types.ObjectId(batch_id), order._id)

    return { data: order }
  }

  @Put(':batch_id/remove-order/:order_id')
  @Permission(Module.ORDER, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Remove batch from order' })
  async removeBatchFromOrder(
    @Param('batch_id', ParseObjectIdPipe) batch_id: string,
    @Param('order_id', ParseObjectIdPipe) order_id: string,
  ) {
    const order = await this.orderService.removeBatchFromOrder(
      batch_id,
      order_id,
    )

    await this.orderService.changeOrderBatchTOld(order_id, batch_id)
    await this.batchService.deleteOrder(
      new Types.ObjectId(batch_id),
      new Types.ObjectId(order_id),
    )

    return { data: order }
  }

  @Delete(':id')
  @Permission(Module.ORDER, Action.CAN_DELETE)
  @ApiOperation({ summary: 'Delete order' })
  async remove(@Param('id') id: string) {
    const order = await this.orderService.delete(id)

    return { data: order }
  }
}
