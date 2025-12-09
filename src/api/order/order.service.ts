import { Inject, Injectable, forwardRef } from '@nestjs/common'
import { BadRequestException } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Response } from 'express'
import { Model, Types } from 'mongoose'

import { Batch, BatchDocument } from 'src/models/batch.schema'
import { Notification, Notification_type } from 'src/models/notification.schema'
import { Order, OrderDocument, OrderType } from 'src/models/order.schema'
import {
  UserNotification,
  UserNotificationDocument,
} from 'src/models/user-notification.schema'
import { UserDocument } from 'src/models/user.schema'

import { ExcelService } from 'src/services/excel.service'

import { CurrencyCode } from 'src/common/enums/currency.enum'
import { OrderStatus } from 'src/common/enums/order-status.enum'
import { ORDER_STATUSES } from 'src/constants/order-status'

import { BatchService } from '../batch/batch.service'
import { CurrencyService } from '../currency/currency.service'
import { NotificationService } from '../notification/notification.service'
import { CreateOrderDTO } from './dto/create-order.dto'
import { OrderQueryDTO } from './dto/order-query.dto'
import { CreatePartialShipmentDTO } from './dto/partial-shipment.dto'
import { UpdateOrderDTO } from './dto/update-order.dto'

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    private readonly notificationService: NotificationService,
    @InjectModel(Batch.name) private readonly batchModel: Model<BatchDocument>,
    @Inject(forwardRef(() => BatchService))
    private readonly batchService: BatchService,
    @InjectModel(UserNotification.name)
    private readonly usernotificationModel: Model<UserNotificationDocument>,
    @InjectModel(Notification.name)
    private readonly notificationModel: Model<Notification>,
    private readonly currencyService: CurrencyService,
    private readonly excelService: ExcelService,
  ) {}

  // private async generateUniqueOrderId(): Promise<string> {
  //   while (true) {
  //     const order_id = Math.floor(100000 + Math.random() * 900000).toString()

  //     const existing_order = await this.orderModel.findOne({
  //       order_id: order_id,
  //     })

  //     if (!existing_order) {
  //       return order_id
  //     }
  //   }
  // }

  async getAll(query: OrderQueryDTO, is_archived?: boolean) {
    const { page = 1, limit = 10, status, user, search, warehouse } = query
    const skip = (page - 1) * limit

    const pipeline = []

    const match_stage = this.getBaseMatchStage({
      is_archived,
      status,
      user,
    })

    if (warehouse) {
      match_stage.warehouse = new Types.ObjectId(warehouse)
    }

    pipeline.push({
      $match: { ...match_stage },
    })

    pipeline.push(...this.getLookupStages())

    if (search) {
      pipeline.push({
        $match: {
          $or: [
            { order_id: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { 'userInfo.user_id': { $regex: search, $options: 'i' } },
            { 'userInfo.phone_number': { $regex: search, $options: 'i' } },
            { 'profileInfo.first_name': { $regex: search, $options: 'i' } },
            { 'profileInfo.last_name': { $regex: search, $options: 'i' } },
          ],
        },
      })
    }

    const total_pipeline = [
      ...pipeline,
      {
        $group: {
          _id: null,
          total_weight: { $sum: '$total_gross_weight' },
          total_capacity: { $sum: '$order_volume' },
          counts: { $sum: '$total_count' },
          box_counts: { $sum: '$box_count' },
        },
      },
    ]

    const count_pipeline = [...pipeline, { $count: 'total' }]

    pipeline.push(...this.getPaginationStages(skip, limit))
    pipeline.push(...this.getDataTransformationStages())

    const [data, count_result, total_result] = await Promise.all([
      this.orderModel.aggregate(pipeline),
      this.orderModel.aggregate(count_pipeline),
      this.orderModel.aggregate(total_pipeline),
    ])

    return this.formatResponse(data, count_result, page, limit, total_result)
  }

  private getBaseMatchStage({
    is_archived,
    status,
    user,
  }: {
    is_archived?: boolean
    status?: OrderStatus
    user?: string
  }) {
    const match_stage: Record<string, any> = {}

    if (typeof is_archived !== 'undefined') {
      match_stage.is_archived = is_archived
    }

    if (status && status !== OrderStatus.ALL) {
      match_stage.status = status
    }

    if (user) {
      try {
        match_stage.user = new Types.ObjectId(user)
      } catch (error) {
        throw new BadRequestException('Invalid user ID format')
      }
    }

    return match_stage
  }

  private getLookupStages() {
    return [
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userInfo',
        },
      },
      {
        $lookup: {
          from: 'profiles',
          localField: 'user',
          foreignField: 'user',
          as: 'profileInfo',
        },
      },
      {
        $lookup: {
          from: 'warehouses',
          localField: 'warehouse',
          foreignField: '_id',
          as: 'warehouseInfo',
        },
      },
      {
        $unwind: {
          path: '$warehouseInfo',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          userInfo: { $arrayElemAt: ['$userInfo', 0] },
          profileInfo: { $arrayElemAt: ['$profileInfo', 0] },
        },
      },
    ]
  }

  private getPaginationStages(skip: number, limit: number) {
    return [{ $sort: { created_at: -1 } }, { $skip: skip }, { $limit: limit }]
  }

  private getDataTransformationStages() {
    return [
      {
        $group: {
          _id: null,
          data: { $push: '$$ROOT' },
          total_weight: { $sum: '$gross_weight' },
          total_capacity: { $sum: '$order_volume' },
          counts: { $sum: '$total_count' },
          places: { $sum: '$total_places' },
        },
      },
      {
        $addFields: {
          data: {
            $map: {
              input: '$data',
              as: 'item',
              in: {
                $mergeObjects: [
                  '$$item',
                  {
                    total_weight: '$total_weight',
                    total_capacity: '$total_capacity',
                    counts: '$counts',
                    places: '$places',
                  },
                ],
              },
            },
          },
        },
      },
      { $unwind: '$data' },
      { $replaceRoot: { newRoot: '$data' } },
      {
        $project: {
          _id: 1,
          order_id: 1,
          status: 1,
          status_history: 1,
          status_updated_at: 1,
          description: 1,
          box_count: 1,
          box_items: 1,
          box_height: 1,
          box_width: 1,
          box_length: 1,
          box_material: 1,
          order_date: 1,
          order_type: 1,
          total_cost: 1,
          gross_weight: 1,
          total_gross_weight: 1,
          arrival_time: 1,
          additional_costs: 1,
          transit_zone: 1,
          note: 1,
          total_count: 1,
          order_volume: 1,
          images: 1,
          created_at: 1,
          updated_at: 1,
          user: {
            _id: '$userInfo._id',
            user_id: '$userInfo.user_id',
            phone_number: '$userInfo.phone_number',
            status: '$userInfo.status',
            first_name: '$profileInfo.first_name',
            last_name: '$profileInfo.last_name',
          },
          warehouse: {
            _id: '$warehouseInfo._id',
            short_name: '$warehouseInfo.short_name',
          },
          total_weight: 1,
          total_capacity: 1,
          counts: 1,
          places: 1,
        },
      },
    ]
  }

  private formatResponse(
    data: any[],
    count_result: any[],
    page: number,
    limit: number,
    total_result: any[],
  ) {
    const total_records = count_result[0]?.total || 0
    const total_pages = Math.ceil(total_records / limit)

    return {
      data,
      pagination: {
        total_records,
        current_page: page,
        total_pages,
        next_page: page < total_pages ? page + 1 : null,
        prev_page: page > 1 ? page - 1 : null,
      },
      totals: {
        total_weight: total_result[0]?.total_weight || 0,
        total_capacity: total_result[0]?.total_capacity || 0,
        counts: total_result[0]?.counts || 0,
        box_counts: total_result[0]?.box_counts || 0,
      },
    }
  }

  async create(data: CreateOrderDTO & { warehouse: Types.ObjectId }) {
    const {
      warehouse,
      box_height,
      box_width,
      box_length,
      box_count,
      box_items,
      gross_weight,
      additional_costs,
      ...rest
    } = data

    const order_volume = +(
      box_height *
      box_width *
      box_length *
      box_count
    ).toFixed(5)

    const total_gross_weight = gross_weight * box_count

    const order: OrderDocument = await this.orderModel.create({
      ...rest,
      warehouse,
      box_height,
      box_width,
      box_length,
      box_count,
      box_items,
      gross_weight,
      total_count: box_count * box_items,
      order_volume,
      net_weight: gross_weight * 0.95,
      total_gross_weight,
      additional_costs,
      status: OrderStatus.IN_CHINA_WAREHOUSE,
      status_updated_at: new Date(),
      order_date: new Date(),
      status_history: [
        {
          status: OrderStatus.IN_CHINA_WAREHOUSE,
          date: new Date(),
        },
      ],
      average_weight: total_gross_weight / order_volume,
    })

    // sending notification
    const status_obj = ORDER_STATUSES.find((s) => s.status === order.status)

    await this.notificationService.sendNotificationToUserWIthBot(
      data.user,
      order._id.toString(),
      {
        title: status_obj.title,
        body: status_obj.body,
        entity_id: order._id,
        type: Notification_type.SELF,
      },
    )

    return order
  }

  async get(order_id: string) {
    const order = await this.orderModel
      .findById(order_id)
      .populate('user')
      .lean()

    let estimated_arrival_date: Date | null = null
    const batch = await this.batchService.getBatchById(order_id)

    if (batch?.estimated_arrival_date) {
      const statuses_for_tomorrow = [
        'new',
        'in_china_warehouse',
        'to_china_border',
        'in_transit',
      ]

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const date = new Date(batch.estimated_arrival_date)
      date.setHours(0, 0, 0, 0)

      if (date < today && statuses_for_tomorrow.includes(batch.status)) {
        const tomorrow = new Date()
        tomorrow.setDate(tomorrow.getDate() + 1)
        tomorrow.setHours(0, 0, 0, 0)
        estimated_arrival_date = tomorrow
      } else {
        estimated_arrival_date = batch.estimated_arrival_date
      }
    }

    return { ...order, estimated_arrival_date }
  }

  async getOne(order_id: string) {
    const order = await this.orderModel
      .findById(order_id)
      .populate('user')
      .lean()

    return order
  }

  async findUserOrders(user_id: string) {
    return this.orderModel
      .find({ user: user_id, is_archived: false })
      .populate('user')
      .sort({ created_at: -1 })
      .exec()
  }

  async update(id: string, data: UpdateOrderDTO) {
    const order = await this.orderModel.findById(id)

    // Use old values if new ones are not provided
    const box_height = data.box_height ?? order.box_height
    const box_width = data.box_width ?? order.box_width
    const box_length = data.box_length ?? order.box_length
    const box_count = data.box_count ?? order.box_count
    const box_items = data.box_items ?? order.box_items
    const gross_weight = data.gross_weight ?? order.gross_weight
    const additional_costs = data.additional_costs ?? order.additional_costs

    // batch update
    if (order.batch) {
      await this.batchService.update(order.batch.toString(), {
        extra_info: { transportation_costs: gross_weight * 0.3 },
      })
    }

    const order_volume = +(
      box_height *
      box_width *
      box_length *
      box_count
    ).toFixed(5)

    const total_gross_weight = gross_weight * box_count

    const customs_value =
      data.extra_info?.customs_value ?? order.extra_info?.customs_value ?? 0
    const cct_cost =
      data.extra_info?.cct_cost ?? order.extra_info?.cct_cost ?? 0
    const china_debt_in_usd =
      data.extra_info?.china_debt_in_usd ??
      order.extra_info?.china_debt_in_usd ??
      0

    const campaign_share = customs_value * 0.2
    const customs_value_with_service = customs_value + campaign_share
    const average_weight = total_gross_weight / order_volume
    const k = this.calculateK(average_weight)

    const customs_value_in_usd =
      await this.currencyService.convertUZSToCurrency(
        CurrencyCode.USD,
        customs_value,
      )

    let customs_value_with_service_in_usd =
      await this.currencyService.convertUZSToCurrency(
        CurrencyCode.USD,
        customs_value_with_service,
      )

    let freight_cost = k * order_volume

    // to update admin manually
    if ((data.extra_info?.freight_cost ?? 0) > 0) {
      freight_cost = data.extra_info!.freight_cost
    }

    const total_cost =
      customs_value_with_service_in_usd +
      cct_cost +
      freight_cost +
      china_debt_in_usd +
      additional_costs

    const total_count = box_count * box_items

    // to update admin manually
    if ((data.extra_info?.customs_value_with_service_in_usd ?? 0) > 0) {
      customs_value_with_service_in_usd =
        data.extra_info!.customs_value_with_service_in_usd
    }

    const extra_info = {
      ...data.extra_info,
      campaign_share,
      customs_value_in_usd,
      customs_value_with_service,
      customs_value_with_service_in_usd,
      k,
      freight_cost,
      cct_cost,
      china_debt_in_usd,
      cost_of_per_amount:
        (data.extra_info?.amount_of_hash ??
          order.extra_info?.amount_of_hash ??
          0) * total_count,
    }

    const update_payload = {
      ...data,
      total_count,
      order_volume,
      net_weight: gross_weight * 0.95,
      total_gross_weight,
      average_weight,
      extra_info: {
        ...extra_info,
        cost_per_cbm: total_cost / order_volume,
        cost_per_kg: total_cost / gross_weight,
      },
      total_cost,
    }

    return this.orderModel
      .findOneAndUpdate(
        { _id: id },
        {
          $set: update_payload,
        },
        { new: true },
      )
      .exec()
  }

  async delete(id: string) {
    const user_notification = await this.usernotificationModel.findOneAndDelete(
      { order: new Types.ObjectId(id) },
    )

    await this.notificationModel.findOneAndDelete({
      _id: user_notification?.notification,
    })

    return this.orderModel.findByIdAndDelete({ _id: id }).exec()
  }

  async updateStatus(id: string, data: UpdateOrderDTO, user_id: string) {
    const order = await this.orderModel
      .findOneAndUpdate(
        { _id: id, is_archived: false },
        {
          ...data,
          status_updated_at: new Date(),
          $push: {
            status_history: {
              status: data.status,
              date: data.status_updated_at || new Date(),
            },
          },
        },
        { new: true },
      )
      .exec()

    if (order && order?.user) {
      const status_obj = ORDER_STATUSES.find((s) => s.status === data.status)
      await this.notificationService.sendNotificationToUserWIthBot(
        new Types.ObjectId(user_id),
        order._id.toString(),
        {
          title: status_obj.title,
          body: status_obj.body,
          type: Notification_type.SELF,
          entity_id: order._id,
        },
      )
    }

    return order
  }

  async getOrderStatusCounts(user_id?: Types.ObjectId) {
    const statuses = [
      OrderStatus.IN_CHINA_WAREHOUSE,
      OrderStatus.TO_CHINA_BORDER,
      OrderStatus.IN_TRANSIT,
      OrderStatus.TO_UZB_CUSTOMS,
      OrderStatus.IN_CUSTOMS,
      OrderStatus.DELIVERED,
    ]

    const result: Record<string, any> = { is_archived: false }

    const query = user_id
      ? { user: user_id, is_archived: false }
      : { is_archived: false }

    const total = await this.orderModel.countDocuments(query)
    result.all = total

    const status_counts = await Promise.all(
      statuses.map(async (status) => {
        return {
          status,
          count: await this.orderModel.countDocuments({ ...query, status }),
        }
      }),
    )

    status_counts.forEach(({ status, count }) => {
      result[status.toLowerCase().replace(/_/g, '')] = count
    })

    return {
      all: result.all,
      pending: result.pending || 0,
      in_china_warehouse: result.inchinawarehouse || 0,
      to_china_border: result.tochinaborder || 0,
      in_transit: result.intransit || 0,
      to_uzb_customs: result.touzbcustoms || 0,
      in_customs: result.incustoms || 0,
      delivered: result.delivered || 0,
    }
  }

  async getUserOrderCounts(user_id: string) {
    const pipeline = [
      {
        $match: {
          user: new Types.ObjectId(user_id),
          is_archived: false,
        },
      },
      {
        $facet: {
          total: [{ $count: 'count' }],
          active: [
            {
              $match: {
                status: {
                  $in: [
                    OrderStatus.IN_CHINA_WAREHOUSE,
                    OrderStatus.TO_CHINA_BORDER,
                    OrderStatus.IN_TRANSIT,
                    OrderStatus.TO_UZB_CUSTOMS,
                    OrderStatus.IN_CUSTOMS,
                  ],
                },
              },
            },
            { $count: 'count' },
          ],
          delivered: [
            {
              $match: {
                status: OrderStatus.DELIVERED,
              },
            },
            { $count: 'count' },
          ],
        },
      },
    ]

    const [result] = await this.orderModel.aggregate(pipeline)

    return {
      total: result.total[0]?.count || 0,
      active: result.active[0]?.count || 0,
      delivered: result.delivered[0]?.count || 0,
    }
  }

  async getUserOrders(user_id: string, query: Record<string, any>) {
    const { status } = query

    const active_statuses = [
      OrderStatus.IN_CHINA_WAREHOUSE,
      OrderStatus.TO_CHINA_BORDER,
      OrderStatus.IN_TRANSIT,
      OrderStatus.TO_UZB_CUSTOMS,
      OrderStatus.IN_CUSTOMS,
    ]

    const match: Record<string, any> = {
      user: new Types.ObjectId(user_id),
      is_archived: false,
    }

    if (status) {
      if (status === 'pending') {
        match.status = { $in: active_statuses }
      } else if (status === 'delivered') {
        match.status = OrderStatus.DELIVERED
      } else if (Object.values(OrderStatus).includes(status)) {
        match.status = status
      }
    }
    const [orders] = await Promise.all([
      this.orderModel
        .find(match)
        .populate('user', ['_id', 'user_id', 'phone_number', 'status'])
        .populate('batch', [
          '_id',
          'name',
          'estimated_arrival_date',
          'container_number',
          'status',
        ])
        .sort({ created_at: -1 })
        .exec(),
    ])

    return {
      data: orders,
    }
  }

  async createPartialShipment(
    order_id: string,
    data: CreatePartialShipmentDTO,
  ) {
    const order = await this.orderModel.findById(order_id)

    const { box_count: new_box_count } = data
    const {
      box_height,
      box_width,
      box_length,
      gross_weight,
      box_items,
      status,
      user,
      description,
      box_count,
      additional_costs,
      extra_info,
      images,
      batch,
      box_material,
      arrival_time,
    } = order

    const unit_volume = box_height * box_width * box_length
    const new_order_volume = Number((unit_volume * new_box_count).toFixed(5))
    const remaining_box_count = box_count - new_box_count
    const remaining_order_volume = Number(
      (unit_volume * remaining_box_count).toFixed(5),
    )
    const new_additional_costs = new_box_count * (additional_costs / box_count)
    const total_gross_weight_per_box = gross_weight * new_box_count

    const shipped_order = new this.orderModel({
      user,
      status,
      description,
      box_count: new_box_count,
      box_items,
      average_weight: total_gross_weight_per_box / new_order_volume,
      total_count: new_box_count * box_items,
      net_weight: gross_weight * 0.95,
      gross_weight,
      total_gross_weight: total_gross_weight_per_box,
      order_volume: new_order_volume,
      order_type: OrderType.FULL,
      order_date: new Date(),
      status_updated_at: new Date(),
      note: extra_info?.note,
      images,
      box_height,
      box_width,
      box_length,
      box_material,
      arrival_time,
      batch: null,
      old_batch: batch,
      additional_costs: new_additional_costs,
      status_history: [{ status, date: new Date() }],
    })

    // Update the original order
    Object.assign(order, {
      box_count: remaining_box_count,
      order_volume: remaining_order_volume,
      total_count: remaining_box_count * box_items,
      order_type: OrderType.PARTIAL,
      additional_costs: additional_costs - new_additional_costs,
      total_gross_weight: order.total_gross_weight - total_gross_weight_per_box,
      average_weight: order.average_weight - gross_weight / new_order_volume,
      old_batch: batch,
    })

    await Promise.all([order.save(), shipped_order.save()])

    return {
      remaining_order: order,
      shipped_order: shipped_order,
    }
  }

  async getOrdersByBatch(query: OrderQueryDTO) {
    const { status, user, search } = query

    const batch_filter: Record<string, any> = { is_archived: false }
    if (status && status !== OrderStatus.ALL) {
      batch_filter.status = status
    }

    let batches = await this.batchModel
      .find(batch_filter)
      .sort({ updated_at: -1 })
      .lean()

    if (search) {
      const keyword = search.toLowerCase()
      batches = batches.filter((batch) =>
        batch.name.toLowerCase().includes(keyword),
      )
    }

    if (batches.length === 0) {
      return { with_batch: [] }
    }

    const batch_ids = batches.map((b) => b._id)

    const match_stage: Record<string, any> = {
      is_archived: false,
      batch: { $in: batch_ids },
    }

    if (status && status !== OrderStatus.ALL) {
      match_stage.status = status
    }

    if (user) {
      try {
        match_stage.user = new Types.ObjectId(user)
      } catch {
        throw new BadRequestException('Invalid user ID format')
      }
    }

    const pipeline: any[] = [
      { $match: match_stage },

      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userInfo',
        },
      },
      {
        $unwind: {
          path: '$userInfo',
          preserveNullAndEmptyArrays: true,
        },
      },
    ]

    // Search filter (after unwind, to enable userInfo filtering)
    if (search) {
      const regex = new RegExp(search, 'i')
      pipeline.push({
        $match: {
          $or: [
            { order_id: { $regex: regex } },
            { 'userInfo.user_id': { $regex: regex } },
            { 'userInfo.phone_number': { $regex: regex } },
          ],
        },
      })
    }

    pipeline.push({
      $group: {
        _id: '$batch',
        orders: { $push: '$$ROOT' },
        count: { $sum: 1 },
        total_weight: {
          $sum: { $ifNull: ['$total_gross_weight', 0] },
        },
        total_capacity: {
          $sum: { $ifNull: ['$order_volume', 0] },
        },
      },
    })

    const orders = await this.orderModel.aggregate(pipeline)

    const orders_map = new Map(orders.map((o) => [String(o._id), o]))

    const result = batches.map((batch) => {
      const o = orders_map.get(String(batch._id)) || {
        orders: [],
        count: 0,
        total_weight: 0,
        total_capacity: 0,
      }

      return {
        batch: {
          _id: batch._id,
          name: batch.name,
          status: batch.status,
          is_ready: batch.is_ready,
          estimated_arrival_date: batch.estimated_arrival_date,
          container_number: batch.container_number,
          created_time: batch.created_time,
          extra_info: batch.extra_info,
        },
        count: o.count,
        total_weight: o.total_weight,
        total_capacity: o.total_capacity,
      }
    })

    return { with_batch: result }
  }

  async changeOrderStatusBasedOnBatch(
    batch_id: string,
    status: string,
    transit_zone?: string,
  ): Promise<void> {
    const batch = new Types.ObjectId(batch_id)
    const orders = await this.orderModel.find({ batch }).populate('user')

    const status_obj = ORDER_STATUSES.find((s) => s.status === status)

    const notified_user_ids = new Set<string>()

    for (const order of orders) {
      const user = order?.user as unknown as UserDocument

      if (user?.telegram_id) {
        const user_id = user._id.toString()
        if (!notified_user_ids.has(user_id)) {
          notified_user_ids.add(user_id)

          await this.notificationService.sendNotificationToUserWIthBot(
            user._id,
            order._id.toString(),
            {
              title: status_obj.title,
              body: status_obj.body,
              entity_id: order._id,
              type: Notification_type.SELF,
            },
          )
        }
      }
    }

    await this.orderModel.updateMany(
      { batch },
      {
        status,
        status_updated_at: new Date(),
        transit_zone,
        $push: {
          status_history: {
            status,
            date: new Date(),
          },
        },
      },
    )
  }

  async archiveOrUnarchiveOrder(order_id: string, is_archived?: boolean) {
    return this.orderModel
      .findOneAndUpdate(
        { _id: order_id },
        { $set: { is_archived: is_archived } },
        { new: true },
      )
      .exec()
  }

  async getOrdersWithoutBatch(
    status?: OrderStatus,
    page: number = 1,
    limit: number = 10,
    search?: string,
  ) {
    const page_num = parseInt(String(page)) || 1
    const limit_num = parseInt(String(limit)) || 10
    const skip = (page_num - 1) * limit_num

    const pipeline: any[] = [
      {
        $match: {
          batch: null,
          is_archived: false,
          ...(status && status !== OrderStatus.ALL ? { status } : {}),
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userInfo',
        },
      },
      {
        $lookup: {
          from: 'profiles',
          localField: 'user',
          foreignField: 'user',
          as: 'profileInfo',
        },
      },
      {
        $addFields: {
          userInfo: { $arrayElemAt: ['$userInfo', 0] },
          profileInfo: { $arrayElemAt: ['$profileInfo', 0] },
        },
      },
      {
        $match: {
          ...(search
            ? {
                $or: [
                  { 'userInfo.user_id': { $regex: search, $options: 'i' } },
                  {
                    'profileInfo.first_name': { $regex: search, $options: 'i' },
                  },
                  {
                    'profileInfo.last_name': { $regex: search, $options: 'i' },
                  },
                ],
              }
            : {}),
        },
      },
      { $sort: { updated_at: -1 } },
      { $skip: skip },
      { $limit: limit_num },
      {
        $project: {
          _id: 1,
          order_id: 1,
          status: 1,
          box_count: 1,
          total_gross_weight: 1,
          gross_weight: 1,
          order_volume: 1,
          total_count: 1,
          total_places: 1,
          description: 1,
          created_at: 1,
          user: {
            _id: '$userInfo._id',
            user_id: '$userInfo.user_id',
            phone_number: '$userInfo.phone_number',
            first_name: '$profileInfo.first_name',
            last_name: '$profileInfo.last_name',
          },
        },
      },
    ]

    const count_pipeline = [
      {
        $match: {
          batch: null,
          is_archived: false,
          ...(status && status !== OrderStatus.ALL ? { status } : {}),
        },
      },
      { $count: 'total' },
    ]

    const [data, count_result] = await Promise.all([
      this.orderModel.aggregate(pipeline),
      this.orderModel.aggregate(count_pipeline),
    ])

    const total_records = count_result[0]?.total || 0
    const total_pages = Math.ceil(total_records / limit_num)

    return {
      data,
      pagination: {
        total_records,
        current_page: page_num,
        total_pages,
        next_page: page_num < total_pages ? page_num + 1 : null,
        prev_page: page_num > 1 ? page_num - 1 : null,
      },
      totals: {
        total_weight: data.reduce(
          (sum, order) => sum + (order.total_gross_weight || 0),
          0,
        ),
        total_capacity: data.reduce(
          (sum, order) => sum + (order.order_volume || 0),
          0,
        ),
      },
    }
  }

  async changeOrderBatch(order_id: string, batch_id: string) {
    return this.orderModel
      .findOneAndUpdate(
        { _id: new Types.ObjectId(order_id) },
        { $set: { batch: new Types.ObjectId(batch_id) } },
        { new: true },
      )
      .exec()
  }

  async changeOrderBatchTOld(order_id: string, batch_id: string) {
    return this.orderModel
      .findOneAndUpdate(
        { _id: new Types.ObjectId(order_id) },
        { $set: { old_Batch: new Types.ObjectId(batch_id) } },
        { new: true },
      )
      .exec()
  }

  async removeBatchFromOrder(batch_id: string, order_id: string) {
    return this.orderModel
      .findOneAndUpdate(
        { _id: order_id, batch: new Types.ObjectId(batch_id) },
        { $set: { batch: null } },
        { new: true },
      )
      .exec()
  }

  private calculateK(average_weight: number): number {
    if (average_weight <= 100) return 110
    if (average_weight <= 150) return 130
    if (average_weight <= 200) return 160
    if (average_weight <= 250) return 180
    if (average_weight <= 300) return 200
    if (average_weight <= 350) return 230
    if (average_weight <= 400) return 260
    if (average_weight <= 450) return 280
    if (average_weight <= 500) return 290
    if (average_weight <= 700) return 300
    if (average_weight <= 850) return 320
    if (average_weight <= 900) return 350
    return 0.55
  }

  async exportWarehouseOrdersToExcel(query: OrderQueryDTO, res: Response) {
    const all_orders_query = { ...query, limit: 10000000 }
    const { data } = await this.getAll(all_orders_query)

    const columns = [
      { header: 'Photo', key: 'images', width: 20 },
      { header: 'Description', key: 'description', width: 25 },
      { header: 'User', key: 'user_id', width: 10 },
      { header: 'Box Count', key: 'box_count', width: 10 },
      { header: 'Box items', key: 'box_items', width: 10 },
      { header: 'Total box items', key: 'total_count', width: 10 },
      { header: 'Gross Weight', key: 'gross_weight', width: 10 },
      { header: 'Height', key: 'box_height', width: 10 },
      { header: 'Width', key: 'box_width', width: 10 },
      { header: 'Lenght', key: 'box_length', width: 10 },
      { header: 'Volume', key: 'order_volume', width: 15 },
      { header: 'Total gross weight', key: 'total_gross_weight', width: 15 },
      { header: 'Box material', key: 'box_material', width: 15 },
      { header: 'Arrival time', key: 'arrival_time', width: 30 },
      { header: 'Additional cost', key: 'additional_costs', width: 10 },
    ]

    const rows = data.map((order) => ({
      images: order.images?.[0] || '',
      description: order.description || '',
      user_id: order.user?.user_id || '',
      box_count: order.box_count || 0,
      box_items: order.box_items || 0,
      total_count: order.total_count || 0,
      gross_weight: order.gross_weight || 0,
      box_height: order.box_height || 0,
      box_width: order.box_width || 0,
      box_length: order.box_length || 0,
      order_volume: order.order_volume || 0,
      total_gross_weight: order.total_gross_weight || 0,
      box_material: order.box_material || '',
      arrival_time: order.arrival_time
        ? new Date(order.arrival_time).toISOString()
        : '',
      additional_costs: order.additional_costs || 0,
    }))

    const style = {
      header: {
        font: { bold: true, color: { argb: 'FFFFFFFF' } },
        fill: {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF2196F3' }, // blue
        },
        alignment: { horizontal: 'center', vertical: 'middle' },
      },
      rows: {
        font: { name: 'Calibri', size: 12 },
        alignment: { vertical: 'middle', horizontal: 'center' },
      },
    } as const

    await this.excelService.exportToExcel(
      'Orders',
      columns,
      rows,
      'orders',
      res,
      style,
    )
  }
}
