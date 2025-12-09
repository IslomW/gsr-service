import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'

import { Admin, AdminDocument } from 'src/models/admin.schema'
import { Batch, BatchDocument } from 'src/models/batch.schema'
import { Order, OrderDocument } from 'src/models/order.schema'
import { Profile, ProfileDocument } from 'src/models/profile.schema'
import { Transaction, TransactionDocument } from 'src/models/transaction.schema'
import { User, UserDocument } from 'src/models/user.schema'
import { Warehouse, WarehouseDocument } from 'src/models/warehouse.schema'

import { OrderStatus } from 'src/common/enums/order-status.enum'
import { Role } from 'src/common/enums/role.enum'
import { UserStatus } from 'src/common/enums/user-status.enum'

@Injectable()
export class StatisticsService {
  constructor(
    @InjectModel(Profile.name)
    private readonly profileModel: Model<ProfileDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Admin.name) private readonly adminModel: Model<AdminDocument>,
    @InjectModel(Batch.name) private readonly batchModel: Model<BatchDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Warehouse.name)
    private readonly warehouseModel: Model<WarehouseDocument>,
    @InjectModel(Transaction.name)
    private readonly transactionModel: Model<TransactionDocument>,
  ) {}

  /**
   * Get order statistics
   */
  async getOrderStatistics(year?: string): Promise<any> {
    const match_query: any = { is_archived: false }

    const now = new Date()
    const start_of_day = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    )
    const start_of_week = new Date(now)
    start_of_week.setDate(now.getDate() - now.getDay())
    start_of_week.setHours(0, 0, 0, 0)
    const start_of_month = new Date(now.getFullYear(), now.getMonth(), 1)
    const start_of_year = new Date(now.getFullYear(), 0, 1)

    const [
      total_orders,
      daily_orders,
      weekly_orders,
      monthly_orders,
      yearly_orders,
      completed_orders,
      in_transit_orders,
      stuck_in_transit_orders,
    ] = await Promise.all([
      this.orderModel.countDocuments({ ...match_query }),
      this.orderModel.countDocuments({
        ...match_query,
        created_at: { $gte: start_of_day },
      }),
      this.orderModel.countDocuments({
        ...match_query,
        created_at: { $gte: start_of_week },
      }),
      this.orderModel.countDocuments({
        ...match_query,
        created_at: { $gte: start_of_month },
      }),
      this.orderModel.countDocuments({
        ...match_query,
        created_at: { $gte: start_of_year },
      }),
      this.orderModel.countDocuments({
        ...match_query,
        status: OrderStatus.DELIVERED,
      }),
      this.orderModel.countDocuments({
        ...match_query,
        status: { $in: [OrderStatus.IN_TRANSIT] },
      }),
      this.orderModel.aggregate([
        {
          $match: {
            ...match_query,
            status: { $in: [OrderStatus.IN_TRANSIT] },
            status_updated_at: {
              $lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            }, // 30 kundan ko‘p IN_TRANSIT bo‘lganlar
          },
        },
        { $count: 'count' },
      ]),
    ])

    // Order growth by month (faqat ko‘rsatilgan yil uchun)
    const selected_year = year ? parseInt(year) : now.getFullYear()
    const order_growth_by_month = await this.orderModel.aggregate([
      {
        $match: {
          ...match_query,
          created_at: {
            $gte: new Date(selected_year, 0, 1),
            $lte: new Date(selected_year, 11, 31, 23, 59, 59, 999),
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$created_at' },
            month: { $month: '$created_at' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.month': 1 } },
    ])

    return {
      total_orders,
      daily_orders,
      weekly_orders,
      monthly_orders,
      yearly_orders,
      completed_orders,
      in_transit_orders,
      stuck_in_transit_orders: stuck_in_transit_orders[0]?.count || 0,
      order_growth_by_month: order_growth_by_month.map((item) => ({
        year: item._id.year,
        month: item._id.month,
        count: item.count,
      })),
    }
  }

  /**
   * Get financial statistics
   */
  async getFinancialStatistics(startDate?: Date, endDate?: Date): Promise<any> {
    const now = new Date()

    // Default startDate: this year start
    const from_date = startDate
      ? new Date(startDate)
      : new Date(now.getFullYear(), 0, 1)
    const to_date = endDate ? new Date(endDate) : now

    const match_query: any = {
      date: {
        $gte: from_date,
        $lte: to_date,
      },
    }

    // Monthly revenue (by month of the selected range)
    const monthly_revenue = await this.transactionModel.aggregate([
      { $match: match_query },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
          },
          total: { $sum: '$converted_amount' },
        },
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          total: 1,
        },
      },
      { $sort: { year: 1, month: 1 } },
    ])

    // Yearly revenue
    const yearly_revenue = await this.transactionModel.aggregate([
      { $match: match_query },
      { $group: { _id: null, total: { $sum: '$converted_amount' } } },
    ])

    // Average order cost (regardless of archived or date range)
    const average_order_cost = await this.orderModel.aggregate([
      { $match: { is_archived: false } },
      { $group: { _id: null, average: { $avg: '$total_cost' } } },
    ])

    // Top 10 customers
    const top_customers = await this.transactionModel.aggregate([
      { $match: match_query },
      { $group: { _id: '$user', totalSpent: { $sum: '$converted_amount' } } },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails',
        },
      },
      {
        $lookup: {
          from: 'profiles',
          localField: '_id',
          foreignField: 'user',
          as: 'profileDetails',
        },
      },
      {
        $project: {
          userId: '$_id',
          totalSpent: 1,
          user_id: { $arrayElemAt: ['$userDetails.user_id', 0] },
          phone: { $arrayElemAt: ['$userDetails.phone_number', 0] },
          firstName: { $arrayElemAt: ['$profileDetails.first_name', 0] },
          lastName: { $arrayElemAt: ['$profileDetails.last_name', 0] },
          companyName: { $arrayElemAt: ['$profileDetails.company_name', 0] },
        },
      },
    ])

    // Batch expenses
    const batch_expenses = await this.batchModel.aggregate([
      {
        $match: {
          created_at: { $gte: from_date, $lte: to_date }, // Use `created_at` if no `date` in batch
        },
      },
      {
        $group: {
          _id: null,
          transportCosts: { $sum: '$extra_info.transportation_costs' },
          borderCosts: { $sum: '$extra_info.border_cost' },
          warehouseCosts: { $sum: '$extra_info.warehouse_cost' },
          documentsCosts: { $sum: '$extra_info.documents_cost' },
        },
      },
    ])

    // Order costs inside batches
    const batch_order_costs = await this.batchModel.aggregate([
      {
        $match: {
          created_at: { $gte: from_date, $lte: to_date }, // Again, based on batch creation time
        },
      },
      {
        $lookup: {
          from: 'orders',
          localField: 'orders',
          foreignField: '_id',
          as: 'orderDetails',
        },
      },
      { $unwind: '$orderDetails' },
      {
        $match: {
          'orderDetails.created_at': { $gte: from_date, $lte: to_date }, // Order date must match
        },
      },
      {
        $group: {
          _id: null,
          total_order_costs: { $sum: '$orderDetails.total_cost' },
        },
      },
    ])

    const base_expenses = batch_expenses[0] || {
      transportCosts: 0,
      borderCosts: 0,
      warehouseCosts: 0,
      documentsCosts: 0,
    }

    const total_order_costs = batch_order_costs[0]?.total_order_costs || 0

    const total_expenses =
      base_expenses.transportCosts +
      base_expenses.borderCosts +
      base_expenses.warehouseCosts +
      base_expenses.documentsCosts +
      total_order_costs

    const total_revenue = yearly_revenue[0]?.total || 0
    const net_profit = total_revenue - total_expenses

    return {
      revenue: {
        monthly: monthly_revenue,
        yearly: total_revenue,
      },
      average_order_cost: average_order_cost[0]?.average || 0,
      top_customers,
      expenses: {
        transportCosts: base_expenses.transportCosts,
        borderCosts: base_expenses.borderCosts,
        warehouseCosts: base_expenses.warehouseCosts,
        documentsCosts: base_expenses.documentsCosts,
        orderCosts: total_order_costs,
        total_expenses,
      },
      net_profit,
    }
  }

  /**
   * Get customer statistics with date filtering
   */
  async getCustomerStatistics(
    start_date?: Date,
    end_date?: Date,
  ): Promise<any> {
    const now = new Date()
    const start_of_month = new Date(now.getFullYear(), now.getMonth(), 1)

    const build_date_query = (
      field: string,
      start?: Date,
      end?: Date,
    ): Record<string, any> => {
      const query: any = {}
      if (start || end) {
        query[field] = {}
        if (start) query[field].$gte = start
        if (end) query[field].$lte = end
      }
      return query
    }

    const user_date_query = build_date_query('created_at', start_date, end_date)

    const active_customers = await this.userModel.countDocuments({
      is_deleted: false,
      status: UserStatus.VERIFIED,
      role: Role.USER,
      ...user_date_query,
    })

    const new_customers_query =
      start_date || end_date
        ? user_date_query
        : { created_at: { $gte: start_of_month } }

    const new_customers = await this.userModel.countDocuments({
      ...new_customers_query,
      is_deleted: false,
      role: Role.USER,
    })

    const order_date_query = {
      is_archived: false,
      ...build_date_query('created_at', start_date, end_date),
    }

    const repeat_customers_data = await this.orderModel.aggregate([
      { $match: order_date_query },
      { $group: { _id: '$user', orderCount: { $sum: 1 } } },
      { $match: { orderCount: { $gt: 1 } } },
      { $count: 'count' },
    ])

    const total_customers_with_orders = await this.orderModel.aggregate([
      { $match: order_date_query },
      { $group: { _id: '$user' } },
      { $count: 'count' },
    ])

    const repeat_customers_count = repeat_customers_data[0]?.count || 0
    const total_customers_count = total_customers_with_orders[0]?.count || 0

    const repeat_customers_percentage =
      total_customers_count > 0
        ? (repeat_customers_count / total_customers_count) * 100
        : 0

    const transaction_date_query = build_date_query(
      'date',
      start_date,
      end_date,
    )

    const customer_stats = await this.orderModel.aggregate([
      { $match: order_date_query },
      {
        $group: {
          _id: '$user',
          orderCount: { $sum: 1 },
          totalSpent: { $sum: '$total_cost' },
        },
      },
      {
        $lookup: {
          from: 'transactions',
          let: { userId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ['$user', '$$userId'] },
                ...transaction_date_query,
              },
            },
            {
              $group: {
                _id: null,
                total_revenue: { $sum: '$converted_amount' },
              },
            },
          ],
          as: 'revenueData',
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails',
        },
      },
      {
        $lookup: {
          from: 'profiles',
          localField: '_id',
          foreignField: 'user',
          as: 'profileDetails',
        },
      },
      {
        $project: {
          userId: '$_id',
          orderCount: 1,
          totalSpent: 1,
          total_revenue: {
            $ifNull: [{ $arrayElemAt: ['$revenueData.total_revenue', 0] }, 0],
          },
          user_id: { $arrayElemAt: ['$userDetails.user_id', 0] },
          phone: { $arrayElemAt: ['$userDetails.phone_number', 0] },
          firstName: { $arrayElemAt: ['$profileDetails.first_name', 0] },
          lastName: { $arrayElemAt: ['$profileDetails.last_name', 0] },
          companyName: { $arrayElemAt: ['$profileDetails.company_name', 0] },
        },
      },
      { $sort: { orderCount: -1 } },
    ])

    return {
      active_customers,
      new_customersThisMonth: new_customers,
      repeat_customers_percentage,
      customer_stats,
    }
  }

  /**
   * Get warehouse statistics with date filtering and specific warehouse option
   */
  async getWarehouseStatistics(
    warehouseId?: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<any> {
    const base_match_query: any = { is_archived: false }

    if (startDate || endDate) {
      base_match_query.created_at = {}
      if (startDate) base_match_query.created_at.$gte = startDate
      if (endDate) base_match_query.created_at.$lte = endDate
    }

    if (warehouseId) {
      base_match_query.warehouse = new Types.ObjectId(warehouseId)
    }

    const incoming_shipments = await this.orderModel.countDocuments({
      ...base_match_query,
      status: {
        $in: [OrderStatus.IN_CHINA_WAREHOUSE],
      },
    })

    const outgoing_shipments = await this.orderModel.countDocuments({
      ...base_match_query,
      status: {
        $nin: [OrderStatus.ALL, OrderStatus.IN_CHINA_WAREHOUSE],
      },
    })

    const current_inventory_match_query: any = {
      status: OrderStatus.IN_CHINA_WAREHOUSE,
      is_archived: false,
    }

    if (warehouseId) {
      current_inventory_match_query.warehouse = new Types.ObjectId(warehouseId)
    }

    const current_inventory = await this.orderModel.aggregate([
      { $match: current_inventory_match_query },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          totalVolume: { $sum: '$order_volume' },
          totalWeight: { $sum: '$total_gross_weight' },
        },
      },
    ])

    const now = new Date()

    const thirty_days_ago = new Date(now.getTime())
    thirty_days_ago.setDate(thirty_days_ago.getDate() - 30)

    const sixty_days_ago = new Date(now.getTime())
    sixty_days_ago.setDate(sixty_days_ago.getDate() - 60)

    const ninety_days_ago = new Date(now.getTime())
    ninety_days_ago.setDate(ninety_days_ago.getDate() - 90)

    const aging_base_query = { ...current_inventory_match_query }

    const [
      less_than30_days,
      between30_and60_days,
      between60_and90_days,
      more_than90_days,
    ] = await Promise.all([
      this.orderModel.countDocuments({
        ...aging_base_query,
        created_at: { $gte: thirty_days_ago },
      }),
      this.orderModel.countDocuments({
        ...aging_base_query,
        created_at: { $lt: thirty_days_ago, $gte: sixty_days_ago },
      }),
      this.orderModel.countDocuments({
        ...aging_base_query,
        created_at: { $lt: sixty_days_ago, $gte: ninety_days_ago },
      }),
      this.orderModel.countDocuments({
        ...aging_base_query,
        created_at: { $lt: ninety_days_ago },
      }),
    ])

    let warehouse_inventory = []
    if (!warehouseId) {
      const warehouses = await this.orderModel.aggregate([
        { $match: current_inventory_match_query },
        {
          $group: {
            _id: '$warehouse',
            count: { $sum: 1 },
            totalVolume: { $sum: '$order_volume' },
            totalWeight: { $sum: '$total_gross_weight' },
          },
        },
        {
          $lookup: {
            from: 'warehouses',
            localField: '_id',
            foreignField: '_id',
            as: 'warehouse_details',
          },
        },
        {
          $project: {
            warehouseId: '$_id',
            count: 1,
            totalVolume: 1,
            totalWeight: 1,
            name: { $arrayElemAt: ['$warehouse_details.short_name', 0] },
            address: { $arrayElemAt: ['$warehouse_details.store_address', 0] },
          },
        },
      ])

      // Enrich each warehouse with incoming, outgoing, and aging analysis
      warehouse_inventory = await Promise.all(
        warehouses.map(async (w) => {
          const wh_query = { warehouse: w.warehouseId, is_archived: false }

          const [
            incoming,
            outgoing,
            less30,
            between30_60,
            between60_90,
            more90,
          ] = await Promise.all([
            this.orderModel.countDocuments({
              ...wh_query,
              status: OrderStatus.IN_CHINA_WAREHOUSE,
            }),
            this.orderModel.countDocuments({
              ...wh_query,
              status: {
                $nin: [OrderStatus.ALL, OrderStatus.IN_CHINA_WAREHOUSE],
              },
            }),
            this.orderModel.countDocuments({
              ...wh_query,
              status: OrderStatus.IN_CHINA_WAREHOUSE,
              created_at: { $gte: thirty_days_ago },
            }),
            this.orderModel.countDocuments({
              ...wh_query,
              status: OrderStatus.IN_CHINA_WAREHOUSE,
              created_at: { $lt: thirty_days_ago, $gte: sixty_days_ago },
            }),
            this.orderModel.countDocuments({
              ...wh_query,
              status: OrderStatus.IN_CHINA_WAREHOUSE,
              created_at: { $lt: sixty_days_ago, $gte: ninety_days_ago },
            }),
            this.orderModel.countDocuments({
              ...wh_query,
              status: OrderStatus.IN_CHINA_WAREHOUSE,
              created_at: { $lt: ninety_days_ago },
            }),
          ])

          return {
            ...w,
            incoming_shipments: incoming,
            outgoing_shipments: outgoing,
            agingAnalysis: {
              less_than30_days: less30,
              between30_and60_days: between30_60,
              between60_and90_days: between60_90,
              more_than90_days: more90,
            },
          }
        }),
      )
    } else {
      const warehouse_details = await this.warehouseModel.findById(warehouseId)
      if (warehouse_details) {
        warehouse_inventory = [
          {
            warehouseId: warehouseId,
            count: current_inventory[0]?.count || 0,
            totalVolume: current_inventory[0]?.totalVolume || 0,
            totalWeight: current_inventory[0]?.totalWeight || 0,
            name: warehouse_details.short_name,
            address: warehouse_details.store_address,
            incoming_shipments,
            outgoing_shipments,
            agingAnalysis: {
              less_than30_days,
              between30_and60_days,
              between60_and90_days,
              more_than90_days,
            },
          },
        ]
      }
    }

    return {
      incoming_shipments,
      outgoing_shipments,
      current_inventory: current_inventory[0] || {
        count: 0,
        totalVolume: 0,
        totalWeight: 0,
      },
      agingAnalysis: {
        less_than30_days,
        between30_and60_days,
        between60_and90_days,
        more_than90_days,
      },
      warehouse_inventory,
    }
  }

  /**
   * Get delivery time statistics with date filtering
   */
  async getDeliveryTimeStatistics(
    startDate?: Date,
    endDate?: Date,
  ): Promise<any> {
    const DEFAULT_DELIVERY_DAYS = 25
    const MS_IN_A_DAY = 1000 * 60 * 60 * 24

    const match_query: any = {
      status: OrderStatus.DELIVERED,
      is_archived: false,
      status_history: { $exists: true, $ne: [] },
    }

    if (startDate || endDate) {
      match_query.status_history = {
        $elemMatch: {
          status: OrderStatus.DELIVERED,
          ...(startDate && { date: { $gte: startDate } }),
          ...(endDate && {
            date: {
              ...(startDate ? {} : { $gte: new Date(0) }),
              $lte: endDate,
            },
          }),
        },
      }
    }

    const base_pipeline = [
      { $match: match_query },
      {
        $project: {
          warehouse: 1,
          transit_zone: 1,
          inTransitDate: {
            $first: {
              $map: {
                input: {
                  $filter: {
                    input: '$status_history',
                    as: 'item',
                    cond: { $eq: ['$$item.status', OrderStatus.IN_TRANSIT] },
                  },
                },
                as: 'i',
                in: '$$i.date',
              },
            },
          },
          deliveredDate: {
            $last: {
              $map: {
                input: {
                  $filter: {
                    input: '$status_history',
                    as: 'item',
                    cond: { $eq: ['$$item.status', OrderStatus.DELIVERED] },
                  },
                },
                as: 'd',
                in: '$$d.date',
              },
            },
          },
        },
      },
      {
        $project: {
          warehouse: 1,
          transit_zone: 1,
          inTransitDate: 1,
          deliveredDate: 1,
          transitTime: {
            $divide: [
              { $subtract: ['$deliveredDate', '$inTransitDate'] },
              MS_IN_A_DAY,
            ],
          },
          expectedDeliveryDate: {
            $add: ['$inTransitDate', DEFAULT_DELIVERY_DAYS * MS_IN_A_DAY],
          },
          isOnTime: {
            $lte: [
              '$deliveredDate',
              { $add: ['$inTransitDate', DEFAULT_DELIVERY_DAYS * MS_IN_A_DAY] },
            ],
          },
        },
      },
    ]

    const delivery_stats = await this.orderModel.aggregate([
      ...base_pipeline,
      {
        $group: {
          _id: null,
          totalDeliveries: { $sum: 1 },
          onTimeDeliveries: {
            $sum: {
              $cond: [{ $eq: ['$isOnTime', true] }, 1, 0],
            },
          },
          averageTransitTime: { $avg: '$transitTime' },
        },
      },
      {
        $project: {
          _id: 0,
          totalDeliveries: 1,
          onTimeDeliveries: 1,
          averageTransitTime: 1,
          onTimePercentage: {
            $multiply: [
              { $divide: ['$onTimeDeliveries', '$totalDeliveries'] },
              100,
            ],
          },
        },
      },
    ])

    const delayed_by_zone = await this.orderModel.aggregate([
      ...base_pipeline,
      { $match: { isOnTime: false } },
      {
        $group: {
          _id: '$transit_zone',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          transitZone: '$_id',
          count: 1,
          _id: 0,
        },
      },
    ])

    const by_warehouse = await this.orderModel.aggregate([
      ...base_pipeline,
      {
        $group: {
          _id: '$warehouse',
          averageTransitTime: { $avg: '$transitTime' },
          orderCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'warehouses',
          localField: '_id',
          foreignField: '_id',
          as: 'warehouse_details',
        },
      },
      {
        $project: {
          warehouseId: '$_id',
          averageTransitTime: 1,
          orderCount: 1,
          warehouseName: { $arrayElemAt: ['$warehouse_details.short_name', 0] },
          _id: 0,
        },
      },
      { $sort: { averageTransitTime: 1 } },
    ])

    const status_transition_times = await this.orderModel.aggregate([
      { $match: match_query },
      {
        $project: {
          status_history: {
            $sortArray: {
              input: '$status_history',
              sortBy: { date: 1 },
            },
          },
        },
      },
      {
        $project: {
          transitions: {
            $map: {
              input: {
                $range: [0, { $subtract: [{ $size: '$status_history' }, 1] }],
              },
              as: 'index',
              in: {
                from_status: {
                  $arrayElemAt: ['$status_history.status', '$$index'],
                },
                to_status: {
                  $arrayElemAt: [
                    '$status_history.status',
                    { $add: ['$$index', 1] },
                  ],
                },
                from_date: {
                  $arrayElemAt: ['$status_history.date', '$$index'],
                },
                to_date: {
                  $arrayElemAt: [
                    '$status_history.date',
                    { $add: ['$$index', 1] },
                  ],
                },
                duration_days: {
                  $divide: [
                    {
                      $subtract: [
                        {
                          $arrayElemAt: [
                            '$status_history.date',
                            { $add: ['$$index', 1] },
                          ],
                        },
                        {
                          $arrayElemAt: ['$status_history.date', '$$index'],
                        },
                      ],
                    },
                    MS_IN_A_DAY,
                  ],
                },
              },
            },
          },
        },
      },
      { $unwind: '$transitions' },
      {
        $group: {
          _id: {
            from: '$transitions.from_status',
            to: '$transitions.to_status',
          },
          average_duration: { $avg: '$transitions.duration_days' },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          transition: {
            $concat: ['from_', '$_id.from', '_to_', '$_id.to'],
          },
          average_duration: { $round: ['$average_duration', 2] },
          count: 1,
          _id: 0,
        },
      },
    ])

    const formatted_status_times = {
      from_in_china_warehouse_to_to_china_border: 0,
      from_to_china_border_to_in_transit: 0,
      from_in_transit_to_to_uzb_customs: 0,
      from_to_uzb_customs_to_in_customs: 0,
      from_in_customs_to_delivered: 0,
    }

    status_transition_times.forEach((transition) => {
      if (transition.transition in formatted_status_times) {
        formatted_status_times[transition.transition] =
          transition.average_duration
      }
    })

    return {
      delivery_stats: delivery_stats[0] || null,
      delayed_orders_by_transit_zone: delayed_by_zone,
      transit_time_by_warehouse: by_warehouse,
      status_transition_times: formatted_status_times,
    }
  }

  /**
   * Get employee activity statistics
   */
  async getEmployeeActivityStatistics(
    startDate?: Date,
    endDate?: Date,
  ): Promise<any> {
    const user_match_query: any = { role: Role.USER, is_deleted: false }
    const order_match_query: any = { is_archived: false }

    if (startDate || endDate) {
      user_match_query.created_at = {}
      order_match_query.created_at = {}
      if (startDate) {
        user_match_query.created_at.$gte = new Date(startDate)
        order_match_query.created_at.$gte = new Date(startDate)
      }
      if (endDate) {
        user_match_query.created_at.$lte = new Date(endDate)
        order_match_query.created_at.$lte = new Date(endDate)
      }
    }

    // Managers and their clients with order counts
    const manager_client_stats = await this.adminModel.aggregate([
      {
        $match: {
          role: Role.ADMIN,
          is_deleted: false,
        },
      },
      {
        $lookup: {
          from: 'users',
          let: { adminId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ['$created_by', '$$adminId'] },
                ...user_match_query,
              },
            },
            {
              $lookup: {
                from: 'orders',
                let: { userId: '$_id' },
                pipeline: [
                  {
                    $match: {
                      $expr: { $eq: ['$user', '$$userId'] },
                      ...order_match_query,
                    },
                  },
                  {
                    $count: 'total',
                  },
                ],
                as: 'order_stats',
              },
            },
            {
              $addFields: {
                order_count: {
                  $ifNull: [{ $arrayElemAt: ['$order_stats.total', 0] }, 0],
                },
              },
            },
          ],
          as: 'clients',
        },
      },
      {
        $addFields: {
          total_orders_by_clients: { $sum: '$clients.order_count' },
        },
      },
      {
        $project: {
          _id: 1,
          first_name: 1,
          last_name: 1,
          email: 1,
          phone_number: 1,
          clientCount: { $size: '$clients' },
          total_orders_by_clients: 1,
        },
      },
      {
        $sort: {
          total_orders_by_clients: -1,
          clientCount: -1,
        },
      },
    ])

    return {
      manager_client_stats,
    }
  }
}
