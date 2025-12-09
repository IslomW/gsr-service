import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'

import {
  AppLanguages,
  Profile,
  ProfileDocument,
} from 'src/models/profile.schema'
import { UserDeletionReason } from 'src/models/user-deletion-reason.schema'
import { User, UserDocument } from 'src/models/user.schema'

import { CreateUserDeleteReasonDTO } from './dto/create-profile.dto'
import { UpdateProfileDTO } from './dto/update-profile.dto'

@Injectable()
export class ProfileService {
  constructor(
    @InjectModel(Profile.name)
    private readonly profileModel: Model<ProfileDocument>,
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(UserDeletionReason.name)
    private readonly userDeletionReasonModel: Model<UserDeletionReason>,
  ) {}

  async get(user: UserDocument) {
    const profile = await this.profileModel
      .findOne({ user: user._id, is_deleted: false })
      .populate('user')

    return profile
  }

  async update(user: UserDocument, data: UpdateProfileDTO) {
    const profile = await this.profileModel.findOneAndUpdate(
      { user: user._id },
      { ...data, is_deleted: user.is_deleted },
      {
        new: true,
        upsert: true,
      },
    )

    if (data.phone_number) {
      await this.userModel.findOneAndUpdate(
        { _id: user._id },
        { phone_number: data.phone_number },
        { new: true },
      )
    }

    return profile
  }

  async delete(id: Types.ObjectId) {
    await this.profileModel.findByIdAndDelete(id)
  }

  async softDelete(id: Types.ObjectId, data?: CreateUserDeleteReasonDTO) {
    await this.profileModel.findOneAndUpdate(
      { user: id },
      { is_deleted: true },
      { new: true },
    )

    await this.userModel.findOneAndUpdate(
      { _id: id },
      { is_deleted: true },
      { new: true },
    )

    if (data) {
      await this.userDeletionReasonModel.create({
        user: id,
        profile: id,
        type: data.type,
        body: data.body,
      })
    }

    return true
  }

  async getProfileById(user_id: string) {
    const profile = await this.profileModel.aggregate([
      {
        $match: {
          user: new Types.ObjectId(user_id),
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
        $unwind: '$userInfo',
      },
      {
        $project: {
          _id: 1,
          first_name: 1,
          last_name: 1,
          birth_date: 1,
          company_name: 1,
          avatar: 1,
          is_deleted: 1,
          created_at: 1,
          updated_at: 1,
          user: {
            _id: '$userInfo._id',
            phone_number: '$userInfo.phone_number',
            user_id: '$userInfo.user_id',
            telegram_id: '$userInfo.telegram_id',
          },
        },
      },
    ])

    return profile[0] || null
  }

  async updateProfileLanguage(user_id: Types.ObjectId, lang: AppLanguages) {
    const profile = await this.profileModel.findOneAndUpdate(
      { user: user_id },
      { app_lang: lang },
      { new: true },
    )

    return profile
  }
}
