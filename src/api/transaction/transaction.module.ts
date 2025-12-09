import { Module, forwardRef } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'

import { Batch, BatchSchema } from 'src/models/batch.schema'
import { Currency, CurrencySchema } from 'src/models/currency.schema'
import { Order, OrderSchema } from 'src/models/order.schema'
import { Transaction, TransactionSchema } from 'src/models/transaction.schema'

import { BatchModule } from '../batch/batch.module'
import { CurrencyModule } from '../currency/currency.module'
import { TransactionController } from './transaction.controller'
import { TransactionService } from './transaction.service'

@Module({
  imports: [
    CurrencyModule,
    forwardRef(() => BatchModule),
    MongooseModule.forFeature([
      {
        name: Transaction.name,
        schema: TransactionSchema,
      },
      {
        name: Order.name,
        schema: OrderSchema,
      },
      {
        name: Batch.name,
        schema: BatchSchema,
      },
      {
        name: Currency.name,
        schema: CurrencySchema,
      },
    ]),
  ],
  providers: [TransactionService],
  controllers: [TransactionController],
  exports: [TransactionService],
})
export class TransactionModule {}
