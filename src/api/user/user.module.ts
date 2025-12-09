import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'

import { Order, OrderSchema } from 'src/models/order.schema'
import { Profile, ProfileSchema } from 'src/models/profile.schema'
import {
  UserDeletionReason,
  UserDeletionReasonSchema,
} from 'src/models/user-deletion-reason.schema'
import { User, UserSchema } from 'src/models/user.schema'

import { AdminModule } from '../admin/admin.module'
import { AuthModule } from '../auth/auth.module'
import { UserController } from './user.controller'
import { UserService } from './user.service'

@Module({
  imports: [
    AdminModule,
    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
      {
        name: Profile.name,
        schema: ProfileSchema,
      },
      {
        name: UserDeletionReason.name,
        schema: UserDeletionReasonSchema,
      },
      {
        name: Order.name,
        schema: OrderSchema,
      },
    ]),
    AuthModule,
  ],
  providers: [UserService],
  controllers: [UserController],
  exports: [UserService, MongooseModule],
})
export class UserModule {}
