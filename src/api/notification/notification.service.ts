import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { InjectModel } from '@nestjs/mongoose'
import axios from 'axios'
import { Model, Types } from 'mongoose'

import { NotificationToken } from 'src/models/notification-token.schema'
import { Notification, Notification_type } from 'src/models/notification.schema'
import { Profile, ProfileDocument } from 'src/models/profile.schema'
import { UserNotification } from 'src/models/user-notification.schema'
import { User, UserDocument } from 'src/models/user.schema'

import { FirebaseService } from 'src/services/firebase.service'

import { Topic } from 'src/common/enums/notification.enum'
import { AggregationFeatures } from 'src/common/utils/aggregation-api-features'

import { UserService } from '../user/user.service'
import { CreateNotificationTokenDTO } from './dto/create-notification-token.dto'
import { CreateNotificationDTO } from './dto/create-notification.dto'
import { UpdateNotificationDTO } from './dto/update-notification.dto'

@Injectable()
export class NotificationService {
  constructor(
    private readonly firebaseService: FirebaseService,
    private readonly configService: ConfigService,
    private readonly userService: UserService,
    @InjectModel(Notification.name)
    private notificationModel: Model<Notification>,
    @InjectModel(NotificationToken.name)
    private notificationTokenModel: Model<NotificationToken>,
    @InjectModel(UserNotification.name)
    private userNotificationModel: Model<UserNotification>,
    @InjectModel(Profile.name)
    private profileModel: Model<ProfileDocument>,
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
  ) {}

  async getAllNotificationToken() {
    return this.notificationTokenModel.find()
  }

  async getUserNotificationToken(user_id: Types.ObjectId) {
    return this.notificationTokenModel.findOne({ user: user_id })
  }

  async subscribe(user: UserDocument, data: CreateNotificationTokenDTO) {
    await this.notificationTokenModel.findOneAndUpdate(
      {
        user: user._id,
      },
      {
        notification_token: data.notification_token,
      },
      {
        upsert: true,
        new: true,
      },
    )

    const profile = await this.profileModel.findOne({ user: user._id }).lean()
    if (!profile) return false

    const topic = profile.app_lang === 'uz' ? Topic.GLOBAL_UZ : Topic.GLOBAL_RU

    await this.firebaseService.subscribeToTopic(data.notification_token, topic)

    return true
  }

  async unsubscribe(user: UserDocument, data: CreateNotificationTokenDTO) {
    const profile = await this.profileModel.findOne({ user: user._id }).lean()
    if (!profile) return false

    const topic = profile.app_lang === 'uz' ? Topic.GLOBAL_UZ : Topic.GLOBAL_RU

    await this.firebaseService.unsubscribeFromTopic(
      data.notification_token,
      topic,
    )

    await this.notificationTokenModel.deleteOne({
      user: user._id,
      notification_token: data.notification_token,
    })

    return true
  }

  private stripHtmlTags(text: string): string {
    return text.replace(/<[^>]*>/g, '')
  }

  async sendNotification(data: CreateNotificationDTO) {
    const notification = await this.notificationModel.create(data)

    const languages = ['uz', 'ru']
    for (const lang of languages) {
      if (data.title[lang] && data.body[lang]) {
        const topic = lang === 'uz' ? Topic.GLOBAL_UZ : Topic.GLOBAL_RU
        const message = {
          notification: {
            title: data.title[lang],
            body: this.stripHtmlTags(data.body[lang]),
            imageUrl: data.image[lang],
          },
          topic,
          data: {
            id: notification._id.toString(),
            type: data.type,
          },
        }

        await this.firebaseService.sendNotificationToTopic(message)
      }
    }

    return notification
  }

  async sendNotificationWithBot(data: CreateNotificationDTO) {
    const notification = await this.notificationModel.create(data)

    const users = await this.userModel
      .find({
        telegram_id: { $ne: null },
        is_deleted: false,
      })
      .lean()

    const user_ids = users.map((u) => u._id)
    const profiles = await this.profileModel
      .find({ user: { $in: user_ids } })
      .lean()

    const profile_map = new Map<string, (typeof profiles)[number]>()
    for (const profile of profiles) {
      profile_map.set(profile.user.toString(), profile)
    }

    for (const user of users) {
      const profile = profile_map.get(user._id.toString())

      await this.userNotificationModel.create({
        notification: notification._id,
        user: user._id,
        // No specific order in global notification
        order: undefined,
      })

      const lang = profile?.app_lang || 'uz'

      await this.sendNotificationToTokenWithBot(
        {
          title: data.title[lang],
          body: data.body[lang],
          imageUrl: data.image?.[lang],
        },
        +user.telegram_id,
      )
    }

    return notification
  }

  async sendNotificationToUser(
    user_id: Types.ObjectId,
    order: string,
    data: CreateNotificationDTO,
  ) {
    const notification = await this.notificationModel.create({
      ...data,
    })

    await this.userNotificationModel.create({
      notification: notification._id,
      user: user_id,
      order: new Types.ObjectId(order),
    })

    const user_token = await this.notificationTokenModel.findOne({
      user: user_id,
    })

    const profile = await this.profileModel
      .findOne({ user: user_token?.user })
      .lean()

    if (user_token?.notification_token) {
      const result = await this.firebaseService.sendNotificationToToken(
        user_token.notification_token,
        {
          title: data.title[profile?.app_lang],
          body: data.body[profile?.app_lang],
          imageUrl: data.image?.[profile?.app_lang],
        },
        {
          id: order,
          type: 'self',
        },
      )

      // If the token was invalid, remove it from the database
      if (result === null) {
        await this.notificationTokenModel.deleteOne({ _id: user_token._id })
      }
    }

    return notification
  }

  async markAsRead(notification_id: Types.ObjectId, user_id: Types.ObjectId) {
    await this.userNotificationModel.findOneAndUpdate(
      {
        notification: notification_id,
        user: user_id,
      },
      {
        is_read: true,
      },
      {
        upsert: true,
        new: true,
      },
    )

    const notification = await this.notificationModel.findOne({
      _id: notification_id,
    })

    return notification
  }

  async getAll(user: UserDocument, query: any) {
    const aggregation_features = new AggregationFeatures(
      [
        {
          $lookup: {
            from: 'user-notifications',
            let: { notifId: '$_id' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ['$notification', '$$notifId'] },
                      { $eq: ['$user', user._id] },
                    ],
                  },
                },
              },
              {
                $project: { _id: 0, notification: 1, is_read: 1 },
              },
            ],
            as: 'userNotifications',
          },
        },
        {
          $match: {
            $or: [
              { type: 'main' },
              { 'userNotifications.0': { $exists: true } },
            ],
          },
        },
        {
          $addFields: {
            read: {
              $cond: {
                if: { $gt: [{ $size: '$userNotifications' }, 0] },
                then: { $arrayElemAt: ['$userNotifications.is_read', 0] },
                else: false,
              },
            },
          },
        },
        {
          $project: {
            userNotifications: 0,
          },
        },
      ],
      query,
    )
    aggregation_features.filter().sorting().limit().pagination()
    const notifications = await this.notificationModel.aggregate(
      aggregation_features.pipeline,
    )
    const pagination_info = await aggregation_features.getPaginationInfo(
      this.notificationModel,
    )

    return { notifications, pagination_info }
  }

  async getAllNotificationForAdmin() {
    const notifications = await this.notificationModel
      .find({
        type: Notification_type.MAIN,
      })
      .sort({ created_at: -1 })

    return notifications
  }

  async update(id: Types.ObjectId, data: UpdateNotificationDTO) {
    const notification = await this.notificationModel.findByIdAndUpdate(
      id,
      data,
      {
        new: true,
      },
    )

    return notification
  }

  async delete(id: Types.ObjectId) {
    const notification = await this.notificationModel.findByIdAndDelete(id)

    return notification
  }

  async sendNotificationToUserWIthBot(
    user_id: Types.ObjectId,
    order: string,
    data: CreateNotificationDTO,
  ) {
    const notification = await this.notificationModel.create({
      ...data,
    })

    const user = await this.userService.getById(user_id.toString())

    await this.userNotificationModel.create({
      notification: notification._id,
      user: user_id,
      order: new Types.ObjectId(order),
    })

    const profile = await this.profileModel.findOne({ user: user_id }).lean()

    await this.sendNotificationToTokenWithBot(
      {
        title: data.title[profile?.app_lang],
        body: data.body[profile?.app_lang],
        imageUrl: data.image?.[profile?.app_lang],
      },
      +user.telegram_id,
    )

    return notification
  }

  async sendNotificationToTokenWithBot(
    notification: {
      title: string
      body: string
      imageUrl?: string
    },
    chat_id: number,
  ) {
    const BOT_API = this.configService.get<string>('bot_api')
    const BOT_API_KEY = this.configService.get<string>('bot_api_key')

    axios
      .post(
        `${BOT_API}/api/notifications`,
        {
          chatIds: [chat_id],
          message: notification,
        },
        {
          headers: {
            Authorization: `Bearer ${BOT_API_KEY}`,
            'Content-Type': 'application/json',
          },
        },
      )
      .then((res) => {
        console.log('✅ Success:', res.data)
      })
      .catch((err) => {
        console.error('❌ Error:', err.response?.data || err.message)
      })
  }
}
