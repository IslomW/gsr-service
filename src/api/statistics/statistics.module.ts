import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'

import { Admin, AdminSchema } from 'src/models/admin.schema'
import { Batch, BatchSchema } from 'src/models/batch.schema'
import { Order, OrderSchema } from 'src/models/order.schema'
import { Profile, ProfileSchema } from 'src/models/profile.schema'
import { Transaction, TransactionSchema } from 'src/models/transaction.schema'
import { User, UserSchema } from 'src/models/user.schema'
import { Warehouse, WarehouseSchema } from 'src/models/warehouse.schema'

import { StatisticsValidationService } from 'src/services/date.validation.service'

import { StatisticsController } from './statistics.controller'
import { StatisticsService } from './statistics.service'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Admin.name, schema: AdminSchema },
      { name: Batch.name, schema: BatchSchema },
      { name: Order.name, schema: OrderSchema },
      { name: Warehouse.name, schema: WarehouseSchema },
      { name: User.name, schema: UserSchema },
      { name: Transaction.name, schema: TransactionSchema },
      { name: Profile.name, schema: ProfileSchema },
    ]),
  ],
  controllers: [StatisticsController],
  providers: [StatisticsService, StatisticsValidationService],
  exports: [StatisticsService, StatisticsValidationService],
})
export class StatisticsModule {}
