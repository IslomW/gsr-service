import { Module, forwardRef } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'

import {
  BatchCounter,
  BatchCounterSchema,
} from 'src/models/batch-counter.schema'
import { Batch, BatchSchema } from 'src/models/batch.schema'
import { Order, OrderSchema } from 'src/models/order.schema'

import { ExcelService } from 'src/services/excel.service'

import { CurrencyModule } from '../currency/currency.module'
import { OrderModule } from '../order/order.module'
import { TransactionModule } from '../transaction/transaction.module'
import { WarehouseModule } from '../warehouse/warehouse.module'
import { BatchController } from './batch.controller'
import { BatchService } from './batch.service'

@Module({
  imports: [
    CurrencyModule,
    TransactionModule,
    WarehouseModule,
    forwardRef(() => OrderModule),
    MongooseModule.forFeature([
      {
        name: Batch.name,
        schema: BatchSchema,
      },
      {
        name: Order.name,
        schema: OrderSchema,
      },
      {
        name: BatchCounter.name,
        schema: BatchCounterSchema,
      },
    ]),
  ],
  providers: [BatchService, ExcelService],
  controllers: [BatchController],
  exports: [BatchService],
})
export class BatchModule {}
