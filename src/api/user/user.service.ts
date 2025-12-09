import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'

import { Order } from 'src/models/order.schema'
import { Profile } from 'src/models/profile.schema'
import { UserDeletionReason } from 'src/models/user-deletion-reason.schema'
import { User } from 'src/models/user.schema'

import { UserStatus } from 'src/common/enums/user-status.enum'
import { APIFeatures } from 'src/common/utils/api-features'

import { UpdateUserDTO } from './dto/update-user.dto'

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(Profile.name) private readonly profileModel: Model<Profile>,
    @InjectModel(UserDeletionReason.name)
    private readonly userDeletionReasonModel: Model<UserDeletionReason>,
    @InjectModel(Order.name)
    private readonly orderModel: Model<Order>,
  ) {}

  async getAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    is_deleted?: boolean,
  ) {
    const skip = (page - 1) * limit

    const match_stage: Record<string, any> = {}
    if (typeof is_deleted === 'boolean') {
      match_stage.is_deleted = is_deleted
    }

    if (search) {
      const phone_search = search.startsWith('+')
        ? [search.replace('+', '\\+'), search.substring(1)]
        : [`\\+${search}`, search]

      match_stage.$or = [
        { user_id: { $regex: search, $options: 'i' } },
        { phone_number: { $in: phone_search.map((p) => new RegExp(p, 'i')) } },
      ]
    }

    const [result] = await this.userModel.aggregate([
      { $match: match_stage },
      {
        $lookup: {
          from: 'profiles',
          localField: '_id',
          foreignField: 'user',
          pipeline: [
            ...(typeof is_deleted === 'boolean'
              ? [{ $match: { is_deleted } }]
              : []),
          ],
          as: 'profile',
        },
      },
      {
        $lookup: {
          from: 'orders',
          localField: '_id',
          foreignField: 'user',
          pipeline: [{ $count: 'order_count' }],
          as: 'order_info',
        },
      },
      {
        $lookup: {
          from: 'admins',
          localField: 'created_by',
          foreignField: '_id',
          as: 'created_by_admin',
        },
      },
      {
        $addFields: {
          profile: { $arrayElemAt: ['$profile', 0] },
          order_count: {
            $ifNull: [{ $arrayElemAt: ['$order_info.order_count', 0] }, 0],
          },
          created_by: { $arrayElemAt: ['$created_by_admin', 0] },
        },
      },
      { $sort: { created_at: -1 } },
      {
        $facet: {
          metadata: [{ $count: 'total' }],
          data: [{ $skip: skip }, { $limit: limit }],
        },
      },
      {
        $project: {
          data: 1,
          total_records: {
            $ifNull: [{ $arrayElemAt: ['$metadata.total', 0] }, 0],
          },
        },
      },
    ])

    const total_records = result?.total_records || 0
    const total_pages = Math.ceil(total_records / limit)

    return {
      data: result?.data || [],
      pagination: {
        total_records,
        current_page: page,
        total_pages,
        next_page: page < total_pages ? page + 1 : null,
        prev_page: page > 1 ? page - 1 : null,
      },
    }
  }

  async getAllUserDeletionReason(query: Record<string, any>) {
    const features = new APIFeatures(
      this.userDeletionReasonModel
        .find()
        .populate(
          'profile',
          '_id first_name last_name birth_date company_name avatar',
        )
        .populate('user', ' _id phone_number email user_id'),
      query,
    )
      .filter()
      .sorting()
      .pagination()

    const users = await features.mongoose_query
    const pagination_info = await features.getPaginationInfo()

    return {
      data: users,
      pagination: pagination_info,
    }
  }

  async update(id: string, data: UpdateUserDTO) {
    const user = await this.userModel.findByIdAndUpdate(
      id,
      {
        phone_number: data.phone_number,
        user_id: data.user_id,
        created_by: data?.created_by,
        telegram_id: data.telegram_id,
      },
      { new: true },
    )

    if (
      data.first_name ||
      data.last_name ||
      data.avatar ||
      data.birth_date ||
      data.company_name
    ) {
      await this.profileModel.findOneAndUpdate(
        { user: user._id },
        {
          first_name: data.first_name,
          last_name: data.last_name,
          avatar: data.avatar,
          birth_date: data.birth_date,
          company_name: data.company_name,
        },
        {
          new: true,
        },
      )
    }

    return user
  }

  async softDelete(id: string, is_deleted: boolean) {
    const user = await this.userModel.findByIdAndUpdate(
      id,
      { is_deleted: is_deleted },
      { new: true },
    )

    if (user) {
      await this.profileModel.findOneAndUpdate(
        { user: user._id },
        { is_deleted: is_deleted },
        { new: true },
      )
    }

    return user
  }

  async delete(id: string) {
    const user = await this.userModel.findByIdAndDelete(id)

    if (user) {
      await this.profileModel.findOneAndDelete({ user: user._id })
    }

    await this.orderModel.deleteMany({ user: user._id })

    return user
  }

  async getById(id: string) {
    return await this.userModel.findById(id)
  }

  async findOne(filter: Record<string, any>) {
    return this.userModel.findOne(filter)
  }

  async verifyUserOrUnverifyUser(
    id: string,
    status: UserStatus,
    admin_id: Types.ObjectId,
  ) {
    const user = await this.userModel.findOneAndUpdate(
      { _id: id, is_deleted: false },
      { status: status, created_by: admin_id },
      { new: true },
    )

    return user
  }

  async getBalance(user_id: string) {
    const [result] = await this.orderModel.aggregate([
      {
        $match: {
          user: new Types.ObjectId(user_id),
        },
      },
      {
        $group: {
          _id: '$user',
          totalPrice: { $sum: { $ifNull: ['$total_cost', 0] } },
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
              },
            },
            {
              $group: {
                _id: null,
                totalPaid: { $sum: { $ifNull: ['$amount', 0] } },
              },
            },
          ],
          as: 'paymentInfo',
        },
      },
      {
        $unwind: {
          path: '$paymentInfo',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          totalPaid: { $ifNull: ['$paymentInfo.totalPaid', 0] },
          debt: {
            $cond: [
              { $gt: ['$totalPrice', '$paymentInfo.totalPaid'] },
              { $subtract: ['$totalPrice', '$paymentInfo.totalPaid'] },
              0,
            ],
          },
          advance: {
            $cond: [
              { $gt: ['$paymentInfo.totalPaid', '$totalPrice'] },
              { $subtract: ['$paymentInfo.totalPaid', '$totalPrice'] },
              0,
            ],
          },
        },
      },
      {
        $project: {
          _id: 0,
          totalPrice: 1,
          totalPaid: 1,
          debt: 1,
          advance: 1,
        },
      },
    ])

    return (
      result ?? {
        totalPrice: 0,
        totalPaid: 0,
        debt: 0,
        advance: 0,
      }
    )
  }
}
