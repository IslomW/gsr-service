import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, PipelineStage, Types } from 'mongoose'

import { Batch, BatchDocument } from 'src/models/batch.schema'
import { Currency, CurrencyDocument } from 'src/models/currency.schema'
import { Order, OrderDocument } from 'src/models/order.schema'
import { Transaction, TransactionDocument } from 'src/models/transaction.schema'

import { CurrencyCode } from 'src/common/enums/currency.enum'
import { AggregationFeatures } from 'src/common/utils/aggregation-api-features'
import { APIFeatures } from 'src/common/utils/api-features'

import { CurrencyService } from '../currency/currency.service'
import { CreateTransactionDTO } from './dto/create-transaction.dto'
import { UpdateTransactionDTO } from './dto/update-transaction.dto'

@Injectable()
export class TransactionService {
  constructor(
    @InjectModel(Currency.name)
    private currencyModel: Model<CurrencyDocument>,
    @InjectModel(Transaction.name)
    private transactionModel: Model<TransactionDocument>,
    @InjectModel(Batch.name)
    private batchModel: Model<BatchDocument>,
    @InjectModel(Order.name)
    private orderModel: Model<OrderDocument>,
    private curruncyService: CurrencyService,
  ) {}

  async create(data: CreateTransactionDTO) {
    const currency = data.currency

    let converted_amount = data.amount
    let conversion_rate = 1

    if (currency == CurrencyCode.UZS) {
      const currency_data = await this.currencyModel.findOne({
        code: CurrencyCode.USD,
      })
      if (!currency_data) {
        throw new Error(`Currency rate for ${currency} not found`)
      }

      conversion_rate = currency_data.rate_to_uzs
      converted_amount = data.amount / conversion_rate
    }

    return await this.transactionModel.create({
      ...data,
      converted_amount,
      conversion_rate,
      currency,
    })
  }

  async get(_id: string) {
    return await this.transactionModel.findById(_id)
  }

  async getTransactionsByUserId(user_id: string) {
    return await this.transactionModel.find({
      user: new Types.ObjectId(user_id),
    })
  }

  async getAll(query: Record<string, any> = {}) {
    const features = new APIFeatures(
      this.transactionModel.find().sort({ created_at_sort: -1 }),
      query,
    )
      .filter()
      .sorting()
      .pagination()

    const transactions = await features.mongoose_query.populate(
      'user',
      'user_id _id',
    )

    const pagination_info = await features.getPaginationInfo()

    return { transactions, pagination_info }
  }

  async update(id: string, data: UpdateTransactionDTO) {
    const existing = await this.transactionModel.findById(id)

    const new_currency = data.currency
    const new_amount = data.amount

    let conversion_rate = existing.conversion_rate ?? 1
    let converted_amount = existing.converted_amount ?? new_amount

    const currency_changed =
      data.currency && data.currency !== existing.currency
    const amount_changed =
      data.amount !== undefined && data.amount !== existing.amount

    const needs_recalculation = currency_changed || amount_changed

    if (needs_recalculation) {
      if (new_currency == CurrencyCode.UZS) {
        const currency_data = await this.currencyModel.findOne({
          code: CurrencyCode.USD,
        })

        conversion_rate = currency_data.rate_to_uzs
        converted_amount = new_amount / conversion_rate
      } else {
        conversion_rate = 1
        converted_amount = new_amount
      }
    }

    const updated = await this.transactionModel.findByIdAndUpdate(
      id,
      {
        ...data,
        currency: new_currency,
        converted_amount,
        conversion_rate,
      },
      { new: true },
    )

    return updated
  }

  async getTransactionsByBatch(batch: Types.ObjectId) {
    const transactions = await this.transactionModel.find({ batch })
    return transactions
  }

  async getCashInfo(batch_id: string) {
    const results = await this.orderModel.aggregate([
      { $match: { batch: new Types.ObjectId(batch_id) } },

      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },

      {
        $lookup: {
          from: 'transactions',
          let: { userId: '$user._id', batchId: '$batch' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$user', '$$userId'] },
                    { $eq: ['$batch', '$$batchId'] },
                  ],
                },
              },
            },
            {
              $group: {
                _id: null,
                total_paid: { $sum: '$converted_amount' },
              },
            },
          ],
          as: 'payments',
        },
      },

      {
        $group: {
          _id: '$user._id',
          user_id: { $first: '$user.user_id' },
          user: { $first: '$user._id' },
          batch: { $first: '$batch' },
          total_cost: { $sum: { $ifNull: ['$total_cost', 0] } },
          total_paid: { $first: { $arrayElemAt: ['$payments.total_paid', 0] } },
        },
      },

      {
        $lookup: {
          from: 'batches',
          localField: 'batch',
          foreignField: '_id',
          as: 'batch',
        },
      },
      { $unwind: { path: '$batch', preserveNullAndEmptyArrays: true } },

      {
        $project: {
          _id: 0,
          user_id: 1,
          user: 1,
          batch_name: '$batch.name',
          total_cost: 1,
          total_paid: { $ifNull: ['$total_paid', 0] },
          debt: {
            $subtract: ['$total_cost', { $ifNull: ['$total_paid', 0] }],
          },
        },
      },
    ])

    return results
  }

  async getBatchCashSummary(query: Record<string, any>) {
    const initial_pipeline: PipelineStage[] = [
      { $match: { is_archived: false } },

      // 1. Lookup orders
      {
        $lookup: {
          from: 'orders',
          localField: '_id',
          foreignField: 'batch',
          as: 'orders',
        },
      },

      // 2. Unwind orders for transaction join
      {
        $unwind: {
          path: '$orders',
          preserveNullAndEmptyArrays: true,
        },
      },

      // 3. Lookup transactions (user + batch bo‘yicha)
      {
        $lookup: {
          from: 'transactions',
          let: {
            userId: '$orders.user',
            batchId: '$_id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$user', '$$userId'] },
                    { $eq: ['$batch', '$$batchId'] },
                  ],
                },
              },
            },
            {
              $project: {
                converted_amount: 1,
              },
            },
          ],
          as: 'matched_transactions',
        },
      },

      // 4. Group back by batch
      {
        $group: {
          _id: '$_id',
          name: { $first: '$name' },
          status: { $first: '$status' },
          created_time: { $first: '$created_time' },
          orders_count: {
            $sum: { $cond: [{ $ifNull: ['$orders._id', false] }, 1, 0] },
          },
          total_cost: { $sum: { $ifNull: ['$orders.total_cost', 0] } },
          all_transactions: { $push: '$matched_transactions' },
        },
      },

      // 5. Flatten transactions and sum converted_amount
      {
        $project: {
          name: 1,
          status: 1,
          created_time: 1,
          orders_count: 1,
          total_cost: 1,
          transactions: {
            $reduce: {
              input: '$all_transactions',
              initialValue: [],
              in: { $concatArrays: ['$$value', '$$this'] },
            },
          },
        },
      },
      {
        $addFields: {
          total_paid: {
            $sum: '$transactions.converted_amount',
          },
        },
      },
      {
        $addFields: {
          debt: {
            $subtract: ['$total_cost', { $ifNull: ['$total_paid', 0] }],
          },
        },
      },
      {
        $project: {
          _id: 0,
          batch_id: '$_id',
          name: 1,
          status: 1,
          created_time: 1,
          orders_count: 1,
          total_cost: { $round: ['$total_cost', 2] },
          total_paid: { $round: ['$total_paid', 2] },
          debt: { $round: ['$debt', 2] },
        },
      },
    ]

    const features = new AggregationFeatures(initial_pipeline, query)
      .filter()
      .sorting()
      .limit()
      .pagination()

    const batches = await this.batchModel.aggregate(features.pipeline)
    const pagination_info = await features.getPaginationInfo(this.batchModel)

    return { batches, pagination_info }
  }
}
