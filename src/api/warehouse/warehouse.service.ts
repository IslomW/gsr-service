import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'

import { Warehouse, WarehouseDocument } from 'src/models/warehouse.schema'

import { APIFeatures } from 'src/common/utils/api-features'

import { CreateWarehouseDTO } from './dto/create-warehouse.dto'
import { UpdateWarehouseDTO } from './dto/update-warehouse.dto'

@Injectable()
export class WarehouseService {
  constructor(
    @InjectModel(Warehouse.name)
    private warehouseModel: Model<WarehouseDocument>,
  ) {}

  async getAll(query: Record<string, any>) {
    const features = new APIFeatures(this.warehouseModel.find(), query)
      .filter()
      .sorting()
      .pagination()

    const warehouse_info = await features.mongoose_query

    const pagination_info = await features.getPaginationInfo()

    return { warehouse_info, pagination_info }
  }

  async getOne() {
    return this.warehouseModel.findOne()
  }

  async get(id?: string) {
    return this.warehouseModel.findById(id)
  }

  async create(data: CreateWarehouseDTO) {
    return this.warehouseModel.create(data)
  }

  async update(data: UpdateWarehouseDTO, id?: string) {
    return this.warehouseModel.findByIdAndUpdate(id, data, {
      new: true,
    })
  }

  async delete(id: string) {
    return this.warehouseModel.findByIdAndDelete(id)
  }
}
