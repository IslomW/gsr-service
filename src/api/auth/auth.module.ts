import { Global, Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'

import { Admin, AdminSchema } from 'src/models/admin.schema'
import { OTP, OTPSchema } from 'src/models/otp.schema'
import { Profile, ProfileSchema } from 'src/models/profile.schema'
import { User, UserSchema } from 'src/models/user.schema'

import { ValidateService } from 'src/services/init-data-validator.service'
import { SmsService } from 'src/services/sms.service'

import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'

@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Admin.name, schema: AdminSchema },
      { name: Profile.name, schema: ProfileSchema },
      { name: OTP.name, schema: OTPSchema },
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService, SmsService, ValidateService],
  exports: [AuthService],
})
export class AuthModule {}
