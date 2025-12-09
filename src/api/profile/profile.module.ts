import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'

import { Profile, ProfileSchema } from 'src/models/profile.schema'
import {
  UserDeletionReason,
  UserDeletionReasonSchema,
} from 'src/models/user-deletion-reason.schema'
import { User, UserSchema } from 'src/models/user.schema'

import { FirebaseService } from 'src/services/firebase.service'

import { NotificationModule } from '../notification/notification.module'
import { ProfileController } from './profile.controller'
import { ProfileService } from './profile.service'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Profile.name, schema: ProfileSchema },
      { name: User.name, schema: UserSchema },
      { name: UserDeletionReason.name, schema: UserDeletionReasonSchema },
    ]),
    NotificationModule,
  ],
  controllers: [ProfileController],
  providers: [ProfileService, FirebaseService],
  exports: [ProfileService],
})
export class ProfileModule {}
