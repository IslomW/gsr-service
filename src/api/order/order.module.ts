import { Module, forwardRef } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'

import { Batch, BatchSchema } from 'src/models/batch.schema'
import {
  NotificationToken,
  NotificationTokenSchema,
} from 'src/models/notification-token.schema'
import {
  Notification,
  NotificationSchema,
} from 'src/models/notification.schema'
import { Order, OrderSchema } from 'src/models/order.schema'
import { Profile, ProfileSchema } from 'src/models/profile.schema'
import {
  UserNotification,
  UserNotificationSchema,
} from 'src/models/user-notification.schema'

import { ExcelService } from 'src/services/excel.service'
import { FirebaseService } from 'src/services/firebase.service'

import { BatchModule } from '../batch/batch.module'
import { CurrencyModule } from '../currency/currency.module'
import { NotificationModule } from '../notification/notification.module'
import { NotificationService } from '../notification/notification.service'
import { UserModule } from '../user/user.module'
import { OrderController } from './order.controller'
import { OrderService } from './order.service'

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Notification.name,
        schema: NotificationSchema,
      },
      {
        name: Order.name,
        schema: OrderSchema,
      },
      {
        name: NotificationToken.name,
        schema: NotificationTokenSchema,
      },
      {
        name: UserNotification.name,
        schema: UserNotificationSchema,
      },
      {
        name: Batch.name,
        schema: BatchSchema,
      },
      {
        name: Profile.name,
        schema: ProfileSchema,
      },
    ]),
    NotificationModule,
    UserModule,
    forwardRef(() => BatchModule),
    CurrencyModule,
  ],
  controllers: [OrderController],
  providers: [OrderService, NotificationService, FirebaseService, ExcelService],
  exports: [OrderService],
})
export class OrderModule {}
