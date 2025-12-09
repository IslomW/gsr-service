import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { ParseObjectIdPipe } from 'nestjs-object-id'

import { Permission } from 'src/common/decarators/permission.decorator'
import { ResponseDTO } from 'src/common/decarators/response.decarator'
import { Action, Module } from 'src/common/enums/role.enum'
import { PermissionGuard } from 'src/common/guards/permission.guard'

import { BatchService } from '../batch/batch.service'
import { CreateTransactionDTO } from './dto/create-transaction.dto'
import { ResponseTransactionDTO } from './dto/response-transaction.dto'
import { UpdateTransactionDTO } from './dto/update-transaction.dto'
import { TransactionService } from './transaction.service'

@UseGuards(PermissionGuard)
@ApiBearerAuth()
@ApiTags('Transaction')
@Controller('/api/transactions')
export class TransactionController {
  constructor(
    private readonly transactionService: TransactionService,
    private readonly batchService: BatchService,
  ) {}

  @Post('/')
  @Permission(Module.CASH, Action.CAN_ADD)
  @ApiOperation({ summary: 'Create transaction' })
  @ResponseDTO(ResponseTransactionDTO)
  async create(@Body() body: CreateTransactionDTO) {
    const batch = await this.batchService.get(body.batch.toString())
    if (!batch) throw new NotFoundException('BATCH_NOT_FOUND')

    const found_user = batch.orders.find(
      (order) => order?.user._id?.toString() === body.user.toString(),
    )
    if (!found_user)
      throw new BadRequestException('The user has no orders in this batch')

    const transaction = await this.transactionService.create(body)
    return { data: transaction }
  }

  @Get('/')
  @Permission(Module.CASH, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get all transaction' })
  @ResponseDTO(ResponseTransactionDTO, { isArray: true })
  async getAll(@Query() query: Record<string, any>) {
    const { transactions, pagination_info } =
      await this.transactionService.getAll(query)

    return { data: transactions, pagination: pagination_info }
  }

  @Get('/user/:user_id')
  @Permission(Module.CASH, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get transactions by user_id' })
  // @ResponseDTO(ResponseTransactionDTO)
  async getByUser(@Param('user_id') user_id: string) {
    const transactions =
      await this.transactionService.getTransactionsByUserId(user_id)

    if (!transactions) {
      throw new NotFoundException('Transactions not found')
    }

    return { data: transactions }
  }

  @Get('/:id')
  @Permission(Module.CASH, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get transaction by id' })
  @ResponseDTO(ResponseTransactionDTO)
  async get(@Param('id') id: string) {
    const batch = await this.transactionService.get(id)

    if (!batch) {
      throw new NotFoundException('Batch not found')
    }

    return { data: batch }
  }

  @Put('/:id')
  @Permission(Module.CASH, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Update transaction by id' })
  @ResponseDTO(ResponseTransactionDTO)
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() data: UpdateTransactionDTO,
  ) {
    const transaction = await this.transactionService.get(id)
    if (!transaction) throw new NotFoundException('Transaction not found')

    const result = await this.transactionService.update(id, data)

    return { data: result }
  }
}
