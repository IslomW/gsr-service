import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'

import {
  NotificationToken,
  NotificationTokenSchema,
} from 'src/models/notification-token.schema'
import {
  Notification,
  NotificationSchema,
} from 'src/models/notification.schema'
import { Profile, ProfileSchema } from 'src/models/profile.schema'
import {
  UserNotification,
  UserNotificationSchema,
} from 'src/models/user-notification.schema'

import { FirebaseService } from 'src/services/firebase.service'

import { UserModule } from '../user/user.module'
import { NotificationController } from './notification.controller'
import { NotificationService } from './notification.service'

@Module({
  imports: [
    UserModule,
    MongooseModule.forFeature([
      { name: Notification.name, schema: NotificationSchema },
      { name: NotificationToken.name, schema: NotificationTokenSchema },
      { name: UserNotification.name, schema: UserNotificationSchema },
      { name: Profile.name, schema: ProfileSchema },
    ]),
  ],
  providers: [NotificationService, FirebaseService],
  controllers: [NotificationController],
  exports: [NotificationService],
})
export class NotificationModule {}
