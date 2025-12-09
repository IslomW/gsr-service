import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as admin from 'firebase-admin'

import { Topic } from 'src/common/enums/notification.enum'
import { FIREBASE_PRIVATE_KEY_DEV, FIREBASE_PRIVATE_KEY_PROD } from 'src/config'

@Injectable()
export class FirebaseService {
  private firebase_admin: admin.app.App

  constructor(private configService: ConfigService) {
    if (!admin.apps.length) {
      this.firebase_admin = admin.initializeApp({
        credential: admin.credential.cert({
          projectId: this.configService.get<string>('firebase_project_id'),
          privateKey:
            this.configService.get<string>('env') === 'production'
              ? FIREBASE_PRIVATE_KEY_PROD
              : FIREBASE_PRIVATE_KEY_DEV,
          clientEmail: this.configService.get<string>('firebase_client_email'),
        }),
      })
    } else {
      this.firebase_admin = admin.app()
    }
  }

  async subscribeToTopic(token: string, topic: Topic) {
    const response = await this.firebase_admin
      .messaging()
      .subscribeToTopic(token, topic)
    return response
  }

  async unsubscribeFromTopic(token: string, topic: Topic) {
    const response = await this.firebase_admin
      .messaging()
      .unsubscribeFromTopic(token, topic)
    return response
  }

  async sendNotificationToTopic(message: admin.messaging.Message) {
    if (!message.android) {
      message.android = {
        notification: {
          sound: 'default',
        },
      }
    }
    if (!message.apns) {
      message.apns = {
        payload: {
          aps: {
            sound: 'default',
          },
        },
      }
    }

    const response = await this.firebase_admin.messaging().send(message)

    return response
  }

  async sendNotificationToToken(
    token: string,
    notification: {
      title: string
      body: string
      imageUrl?: string
    },
    data?: Record<string, string>,
  ) {
    try {
      const message: admin.messaging.Message = {
        token,
        notification: {
          title: notification.title,
          body: notification.body,
          imageUrl: notification.imageUrl,
        },
        data,
        android: {
          notification: {
            sound: 'default',
          },
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
            },
          },
        },
      }

      return await this.firebase_admin.messaging().send(message)
    } catch (error) {
      if (
        error.code === 'messaging/invalid-argument' ||
        error.code === 'messaging/registration-token-not-registered' ||
        error.code === 'messaging/invalid-registration-token'
      ) {
        return null
      }
      throw error
    }
  }
}
