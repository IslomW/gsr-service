import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Response } from 'express'
import { Model, Types } from 'mongoose'

import {
  BatchCounter,
  BatchCounterDocument,
} from 'src/models/batch-counter.schema'
import { Batch, BatchDocument } from 'src/models/batch.schema'
import { Order, OrderDocument } from 'src/models/order.schema'

import { ExcelService } from 'src/services/excel.service'

import { BatchStatus } from 'src/common/enums/batch.enum'
import { GenerateBatchNameInput } from 'src/common/interfaces/batch-name.interface'
import { APIFeatures } from 'src/common/utils/api-features'

import { TransactionService } from '../transaction/transaction.service'
import { WarehouseService } from '../warehouse/warehouse.service'
import { CreateBatchDTO, UpdateBatchDTO } from './dto/create-batch.dto'

@Injectable()
export class BatchService {
  constructor(
    @InjectModel(Batch.name) private batchModel: Model<BatchDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(BatchCounter.name)
    private batchCounterModel: Model<BatchCounterDocument>,
    private readonly transactionService: TransactionService,
    private readonly excelService: ExcelService,
    private readonly warehouseService: WarehouseService,
  ) {}

  async getAll(query: Record<string, any>) {
    // Add search_fields if not provided
    if (query.search && !query.search_fields) {
      query.search_fields = 'name'
    }

    const features = new APIFeatures(
      this.batchModel
        .find({ is_archived: false })
        .sort({ created_at_sort: -1 }),
      query,
    )
      .filter()
      .sorting()
      .pagination()

    const batches = await features.mongoose_query

    const pagination_info = await features.getPaginationInfo()

    return { batches, pagination_info }
  }

  async getBatchById(id: string) {
    const data = await this.batchModel.findOne({ orders: { $in: [id] } })
    return data
  }

  async get(id: string, is_archived: boolean = false, search?: string) {
    const batch = await this.batchModel.findOne({ _id: id, is_archived })

    if (!batch) {
      return null
    }

    let query = this.orderModel
      .find({
        _id: { $in: batch.orders },
        is_archived,
        status: batch.status,
      })
      .populate('user', 'user_id phone_number _id')

    if (search) {
      query = query.populate({
        path: 'user',
        match: { user_id: { $regex: search, $options: 'i' } },
      })
    }

    const orders = (await query.lean()).filter((order) => order.user)

    const totals = {
      total_weight: orders.reduce(
        (sum, order) => sum + (order.total_gross_weight || 0),
        0,
      ),
      total_capacity: orders.reduce(
        (sum, order) => sum + (order.order_volume || 0),
        0,
      ),
    }

    return {
      _id: batch._id,
      name: batch.name,
      estimated_arrival_date: batch.estimated_arrival_date,
      container_number: batch.container_number,
      orders: orders,
      totals,
      status: batch.status,
      created_time: batch.created_time,
    }
  }

  async getAllOrders(
    id: string,
    is_archived: boolean = false,
    search?: string,
  ) {
    const batch = await this.batchModel.findOne({ _id: id, is_archived })

    if (!batch) {
      return null
    }

    let query = this.orderModel
      .find({ _id: { $in: batch.orders }, is_archived })
      .populate('user', 'user_id phone_number _id')

    if (search) {
      query = query.populate({
        path: 'user',
        match: { user_id: { $regex: search, $options: 'i' } },
      })
    }

    const orders = (await query.lean()).filter((order) => order._id)

    const totals = {
      total_weight: orders.reduce(
        (sum, order) => sum + (order.total_gross_weight || 0),
        0,
      ),
      total_capacity: orders.reduce(
        (sum, order) => sum + (order.order_volume || 0),
        0,
      ),
    }

    return {
      _id: batch._id,
      name: batch.name,
      estimated_arrival_date: batch.estimated_arrival_date,
      container_number: batch.container_number,
      status: batch.status,
      created_time: batch.created_time,
      orders: orders,
      totals,
    }
  }

  async getExistsByName(id: string, name: string) {
    const batch = await this.batchModel.findOne({
      _id: { $ne: id },
      name,
    })

    return batch
  }

  async getOnlyNewBatches() {
    const batches = await this.batchModel
      .find({
        status: BatchStatus.NEW,
        is_archived: false,
      })
      .sort({ created_at: -1 })

    return batches
  }

  async create(data: CreateBatchDTO) {
    const batch_name = await this.generateBatchName(data)

    const batch = await this.batchModel.create({ ...data, name: batch_name })
    return batch
  }

  async update(id: string, data: UpdateBatchDTO) {
    const {
      warehouse_id,
      created_time,
      transport_type,
      batch_type,
      extra_info,
    } = data

    const exists_batch = await this.batchModel.findById(id)
    if (!exists_batch) throw new NotFoundException('Batch not found')

    let batch_name = exists_batch.name

    if (this.hasNameInfluencingFieldsChanged(exists_batch, data)) {
      batch_name = await this.generateBatchName({
        warehouse_id:
          warehouse_id ?? new Types.ObjectId(exists_batch.warehouse_id),
        created_time: created_time ?? exists_batch.created_time,
        transport_type: transport_type ?? exists_batch.transport_type,
        batch_type: batch_type ?? exists_batch.batch_type,
      })
    }

    // merge extra info
    const updated_extra_info = {
      ...JSON.parse(JSON.stringify(exists_batch.extra_info ?? {})),
      ...(extra_info ?? {}),
    }

    const batch = await this.batchModel.findByIdAndUpdate(
      id,
      {
        ...data,
        name: batch_name,
        extra_info: updated_extra_info,
      },
      { new: true },
    )

    return batch
  }

  async updateConfirmation(id: string, is_ready: boolean) {
    const batch = await this.batchModel.findByIdAndUpdate(
      id,
      { is_ready },
      {
        new: true,
      },
    )

    return batch
  }

  async delete(id: string) {
    const batch = await this.batchModel.findByIdAndDelete(id)

    return batch
  }

  async getBatchBasedFiveNumber(name: string) {
    const match = name.match(/\d{5}/)

    const five_digit_number = match[0]

    const existing_batch = await this.batchModel.findOne({
      name: { $regex: new RegExp(five_digit_number + '$') },
    })

    return existing_batch
  }

  async changeBatchStatus(id: string, status: BatchStatus) {
    const batch = await this.batchModel
      .findByIdAndUpdate(id, { status: status }, { new: true })
      .exec()

    return batch
  }

  async addOrder(id: Types.ObjectId, order_id: Types.ObjectId) {
    const batch = await this.batchModel
      .findByIdAndUpdate(
        id,
        {
          $addToSet: { orders: order_id },
        },
        { new: true },
      )
      .exec()

    return batch
  }

  async deleteOrder(id: Types.ObjectId, order_id: Types.ObjectId) {
    const batch = await this.batchModel
      .findByIdAndUpdate(
        id,
        {
          $pull: { orders: order_id },
        },
        { new: true },
      )
      .exec()

    return batch
  }

  async archive(id: string) {
    const batch = await this.batchModel.findById(id)
    if (!batch) {
      return null
    }

    if (batch.orders?.length > 0) {
      await this.orderModel.updateMany(
        { _id: { $in: batch.orders } },
        { is_archived: true },
      )
    }

    // Archive the batch
    const updated_batch = await this.batchModel.findByIdAndUpdate(
      id,
      { is_archived: true },
      { new: true },
    )

    return updated_batch
  }

  async unarchive(id: string) {
    const batch = await this.batchModel.findByIdAndUpdate(
      id,
      { is_archived: false },
      { new: true },
    )

    return batch
  }

  async getArchived(query: Record<string, any>) {
    const features = new APIFeatures(
      this.batchModel.find({ is_archived: true }),
      query,
    )
      .filter()
      .sorting()
      .pagination()

    const batches = await features.mongoose_query
    const pagination_info = await features.getPaginationInfo()

    return { batches, pagination_info }
  }

  async getBatchCountsByOrderStatus() {
    const pipeline = [
      {
        $match: {
          is_archived: false,
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: '$_id',
          count: 1,
        },
      },
    ]

    const results = await this.batchModel.aggregate(pipeline).exec()

    const status_counts = {
      to_china_border: 0,
      in_transit: 0,
      to_uzb_customs: 0,
      in_customs: 0,
      delivered: 0,
    }

    results.forEach((result) => {
      if (result.status) {
        const status_key = result.status.toLowerCase()
        status_counts[status_key] = result.count
      }
    })

    return status_counts
  }

  // Change batch estimated arrival date
  async changeBatchEstimatedArrivalDate(id: string, date: Date) {
    const batch = await this.batchModel
      .findByIdAndUpdate(id, { estimated_arrival_date: date }, { new: true })
      .exec()

    return batch
  }

  // Statistics for batch
  async getBatchStatistics(id: string) {
    const batch = await this.batchModel
      .findById(id)
      .populate({
        path: 'orders',
        model: 'Order',
        populate: {
          path: 'user',
          model: 'User',
        },
      })
      .exec()

    return {
      ...batch.toObject(),
    }
  }

  // Report for all batches
  async getReport() {
    const batches = await this.batchModel
      .find()
      .populate({
        path: 'orders',
        model: 'Order',
        populate: {
          path: 'user',
          model: 'User',
        },
      })
      .exec()

    const report = batches.map((batch) => {
      const {
        transport_cost_in_usd = 0,
        border_cost = 0,
        warehouse_cost = 0,
        documents_cost = 0,
      } = batch.extra_info || {}

      let freight_cost_total = 0
      let additional_costs_total = 0
      let customs_value_total = 0
      let customs_value_with_service_total = 0
      let total_cct_cost = 0
      let total_cct_cost_with_service = 0

      for (const order of (batch.orders as any) || []) {
        freight_cost_total += order.extra_info?.freight_cost || 0
        additional_costs_total += order.additional_costs || 0
        customs_value_total += order.customs_value_in_usd || 0
        customs_value_with_service_total +=
          order.customs_value_with_service_in_usd || 0
        total_cct_cost += order.extra_info?.cct || 0
        total_cct_cost_with_service += order.extra_info?.cct_cost || 0
      }

      const total_batch_cost =
        transport_cost_in_usd +
        border_cost +
        warehouse_cost +
        documents_cost +
        total_cct_cost +
        additional_costs_total +
        customs_value_total

      const total_profit =
        customs_value_with_service_total +
        total_cct_cost_with_service +
        freight_cost_total -
        total_batch_cost

      return {
        batch_id: batch._id,
        batch_name: batch.name,
        transport_type: batch.transport_type,
        transport_cost_in_cny: batch.extra_info.transport_cost_in_cny,
        transport_cost_in_usd,
        border_cost,
        warehouse_cost,
        documents_cost,
        total_cct_cost: total_cct_cost,
        additional_costs_total: +additional_costs_total.toFixed(2),
        customs_value_total: +customs_value_total.toFixed(2),
        customs_value_with_service_total:
          +customs_value_with_service_total.toFixed(2),
        total_cct_cost_with_service: total_cct_cost_with_service.toFixed(2),
        freight_cost_total,
        total_batch_cost: +total_batch_cost.toFixed(2),
        total_profit: +total_profit.toFixed(2),
      }
    })

    return report
  }

  async getSingleBatchReport(batch_id: string) {
    const batch = await this.batchModel
      .findById(batch_id)
      .populate({
        path: 'orders',
        model: 'Order',
        populate: {
          path: 'user',
          model: 'User',
        },
      })
      .exec()

    const {
      transport_cost_in_usd = 0,
      border_cost = 0,
      warehouse_cost = 0,
      documents_cost = 0,
    } = batch.extra_info || {}

    let freight_cost_total = 0
    let additional_costs_total = 0
    let customs_value_total = 0
    let customs_value_with_service_total = 0
    let certification_cost_total = 0

    for (const order of (batch.orders as any) || []) {
      freight_cost_total += order.extra_info?.freight_cost || 0
      additional_costs_total += order.additional_costs || 0
      customs_value_total += order.customs_value_in_usd || 0
      customs_value_with_service_total +=
        order.customs_value_with_service_in_usd || 0
      certification_cost_total += order.extra_info.cct_cost || 0
    }

    const total_batch_cost =
      transport_cost_in_usd +
      border_cost +
      warehouse_cost +
      documents_cost +
      certification_cost_total +
      additional_costs_total +
      customs_value_total

    return {
      batch_id: batch._id,
      batch_name: batch.name,
      freight_cost_total: +freight_cost_total.toFixed(2),
      additional_costs_total: +additional_costs_total.toFixed(2),
      customs_value_total: +customs_value_total.toFixed(2),
      customs_value_with_service_total:
        +customs_value_with_service_total.toFixed(2),
      certification_cost_total: +certification_cost_total.toFixed(2),
      total_batch_cost: +total_batch_cost.toFixed(2),
    }
  }

  async generateBatchName(data: GenerateBatchNameInput): Promise<string> {
    const { warehouse_id, created_time, transport_type, batch_type } = data

    // 1. Extract year
    const date = new Date(created_time)
    const year = date.getUTCFullYear()
    const short_year = String(year).slice(-2)

    // 2. Find warehouse short_name
    const warehouse = await this.warehouseService.get(warehouse_id.toString())
    if (!warehouse) throw new NotFoundException('Warehouse not found')

    const short_name = warehouse.short_name.toUpperCase()

    // 3. Find or create serial number based on year + warehouse + batch_type + transport_type
    const counter = await this.batchCounterModel.findOneAndUpdate(
      { year, warehouse: warehouse_id, batch_type, transport_type },
      { $inc: { serial: 1 } },
      { upsert: true, new: true },
    )

    const serial = counter.serial.toString().padStart(3, '0')

    // 4. Format parts
    const transport = transport_type.toUpperCase()
    const batch = batch_type.toUpperCase()

    // 5. Final format
    return `${short_name}-${short_year}${serial}-${transport}-${batch}`
  }

  hasNameInfluencingFieldsChanged(
    existing: any,
    updates: Partial<UpdateBatchDTO>,
  ) {
    return (
      (updates.warehouse_id &&
        updates.warehouse_id.toString() !== existing.warehouse_id.toString()) ||
      (updates.created_time &&
        new Date(updates.created_time).getTime() !==
          new Date(existing.created_time).getTime()) ||
      (updates.transport_type &&
        updates.transport_type !== existing.transport_type) ||
      (updates.batch_type && updates.batch_type !== existing.batch_type)
    )
  }

  async exportBatchStatistics(batch_id: string, res: Response) {
    const data = (await this.getBatchStatistics(batch_id)) as any

    const columns = [
      { header: 'Order date', key: 'order_date', width: 20 },
      { header: 'Batch', key: 'batch', width: 20 },
      { header: 'Customs payer', key: 'customs_payer', width: 20 },
      { header: 'User', key: 'user', width: 20 },
      { header: 'Description', key: 'description', width: 30 },
      { header: 'Hash code', key: 'hash_code', width: 30 },
      { header: 'Unit of Hash', key: 'unit_of_hash', width: 20 },
      { header: 'Amount of Hash', key: 'amount_of_hash', width: 20 },
      { header: 'Total Box Items', key: 'total_count', width: 20 },
      { header: 'Box Count', key: 'box_count', width: 15 },
      { header: 'Net Weight', key: 'net_weight', width: 15 },
      { header: 'Gross Weight', key: 'gross_weight', width: 15 },
      { header: 'Order Volume', key: 'order_volume', width: 15 },
      { header: 'Average Weight', key: 'average_weight', width: 15 },
      { header: 'CCT', key: 'cct', width: 15 },
      { header: 'Base', key: 'base', width: 15 },
      { header: 'Customs Value', key: 'customs_value', width: 20 },
      { header: 'Campaign Share', key: 'campaign_share', width: 20 },
      { header: 'Customs Value (USD)', key: 'customs_value_in_usd', width: 20 },
      {
        header: 'Customs Value with Service',
        key: 'customs_value_with_service',
        width: 25,
      },
      {
        header: 'Customs Value with Service (USD)',
        key: 'customs_value_with_service_in_usd',
        width: 25,
      },
      { header: 'CCT Cost', key: 'cct_cost', width: 20 },
      { header: 'K', key: 'k', width: 15 },
      { header: 'Freight Cost', key: 'freight_cost', width: 20 },
      { header: 'China Debt (USD)', key: 'china_debt_in_usd', width: 20 },
      { header: 'China Debt (CNY)', key: 'china_debt_in_cny', width: 20 },
      { header: 'Total Cost', key: 'total_cost', width: 20 },
      { header: 'Cost per CBM', key: 'cost_per_cbm', width: 20 },
      { header: 'Cost per KG', key: 'cost_per_kg', width: 20 },
    ]

    const rows = data.orders.map((order) => ({
      order_date: order.order_date
        ? new Date(order.order_date).toISOString()
        : '',
      batch: data.name,
      customs_payer: order.extra_info?.customs_paid_by,
      user: order.user?.user_id || '',
      description: order.description,
      hash_code: order.extra_info.hash_code,
      unit_of_hash: order.extra_info.unit_of_hash,
      amount_of_hash: order.extra_info.amount_of_hash,
      total_count: order.total_count,
      box_count: order.box_count,
      net_weight: order.net_weight,
      gross_weight: order.gross_weight,
      order_volume: order.order_volume,
      average_weight: order.average_weight || 0,
      cct: order.extra_info.cct,
      base: order.extra_info.base,
      customs_value: order.extra_info.customs_value,
      campaign_share: order.extra_info.campaign_share,
      customs_value_in_usd: order.extra_info.customs_value_in_usd,
      customs_value_with_service: order.extra_info.customs_value_with_service,
      customs_value_with_service_in_usd:
        order.extra_info.customs_value_with_service_in_usd,
      cct_cost: order.extra_info.cct_cost,
      k: order.extra_info.k,
      freight_cost: order.extra_info.freight_cost,
      china_debt_in_usd: order.extra_info.china_debt_in_usd,
      china_debt_in_cny: order.extra_info.china_debt_in_cny,
      total_cost: order.total_cost,
      cost_per_cbm: order.extra_info.cost_per_cbm,
      cost_per_kg: order.extra_info.cost_per_kg,
    }))

    const style = {
      header: {
        font: { bold: true, color: { argb: 'FFFFFFFF' } },
        fill: {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF4CAF50' },
        },
        alignment: { horizontal: 'center', vertical: 'middle' },
      },
      rows: {
        font: { name: 'Calibri', size: 12 },
        alignment: { vertical: 'middle', horizontal: 'center' },
      },
    } as const

    await this.excelService.exportToExcel(
      'Batch orders',
      columns,
      rows,
      'orders',
      res,
      style,
    )
  }

  async exportCashInfo(batch_id: string, res: Response) {
    const data = await this.transactionService.getCashInfo(batch_id)

    const columns = [
      { header: 'Batch', key: 'batch', width: 15 },
      { header: 'User', key: 'user', width: 15 },
      { header: 'Total Cost', key: 'total_cost', width: 15 },
      { header: 'Total Paid', key: 'total_paid', width: 15 },
      { header: 'Debt', key: 'debt', width: 15 },
    ]

    const rows = data.map((info) => ({
      batch: info.batch_name,
      user: info.user_id,
      total_cost: info.total_cost,
      total_paid: info.total_paid,
      debt: info.debt,
    }))

    const style = {
      header: {
        font: { bold: true, color: { argb: 'FFFFFFFF' } },
        fill: {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF4CAF50' },
        },
        alignment: { horizontal: 'center', vertical: 'middle' },
      },
      rows: {
        font: { name: 'Calibri', size: 12 },
        alignment: { vertical: 'middle', horizontal: 'center' },
      },
    } as const

    await this.excelService.exportToExcel(
      'Cash info',
      columns,
      rows,
      'cash-info',
      res,
      style,
    )
  }
}
