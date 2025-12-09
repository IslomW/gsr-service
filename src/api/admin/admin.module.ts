import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'

import { Admin, AdminSchema } from 'src/models/admin.schema'

import { WarehouseModule } from '../warehouse/warehouse.module'
import { AdminController } from './admin.controller'
import { AdminService } from './admin.service'

@Module({
  imports: [
    WarehouseModule,
    MongooseModule.forFeature([{ name: Admin.name, schema: AdminSchema }]),
  ],

  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
