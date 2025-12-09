import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'

import { Warehouse, WarehouseSchema } from 'src/models/warehouse.schema'

import { WarehouseController } from './warehouse.controller'
import { WarehouseService } from './warehouse.service'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Warehouse.name, schema: WarehouseSchema },
    ]),
  ],
  providers: [WarehouseService],
  controllers: [WarehouseController],
  exports: [WarehouseService],
})
export class WarehouseModule {}
