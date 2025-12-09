import { Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { InjectModel } from '@nestjs/mongoose'
import * as bcrypt from 'bcryptjs'
import { Model, Types } from 'mongoose'
import * as crypto from 'node:crypto'

import { Admin, AdminDocument } from 'src/models/admin.schema'
import { OTP } from 'src/models/otp.schema'
import { Profile, ProfileDocument } from 'src/models/profile.schema'
import { User, UserDocument } from 'src/models/user.schema'

import { ValidateService } from 'src/services/init-data-validator.service'

import { CreateUserDTO } from '../user/dto/create-user.dto'
import { SignInDTO, SignInWithTelegramDTO, SignUpDTO } from './dto/singin.dto'

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(OTP.name) readonly otpModel: Model<OTP>,
    @InjectModel(Admin.name) readonly adminModel: Model<Admin>,
    @InjectModel(User.name) readonly userModel: Model<UserDocument>,
    @InjectModel(Profile.name) readonly profileModel: Model<ProfileDocument>,
    private readonly jwtService: JwtService,
    private readonly validateService: ValidateService,
  ) {}

  generateOTP() {
    const code = Math.floor(1000 + Math.random() * 9000)

    const code_token = crypto.randomBytes(32).toString('hex')
    const code_hash = crypto
      .createHash('sha256')
      .update(code_token)
      .digest('hex')

    return { code, code_hash }
  }

  async getOTP({
    code,
    code_hash,
    phone_number,
  }: {
    code: number
    code_hash: string
    phone_number: string
  }) {
    const otp = await this.otpModel.findOne({
      phone_number,
      code,
      code_hash,
    })

    return otp
  }

  async createOTP({
    code,
    code_hash,
    phone_number,
  }: {
    code: number
    code_hash: string
    phone_number: string
  }) {
    return await this.otpModel.create({
      code,
      code_hash,
      phone_number,
    })
  }

  async getHash({ code_hash }: { code_hash: string }) {
    const otp = await this.otpModel.findOne({
      code_hash,
    })

    return otp
  }

  deleteOTP(id: Types.ObjectId) {
    return this.otpModel.findByIdAndDelete(id)
  }

  async getUser(id: Types.ObjectId) {
    let user = await this.userModel.findOne({
      _id: id,
      is_deleted: false,
    })

    if (!user) {
      user = await this.adminModel.findOne({
        _id: id,
        is_deleted: false,
      })
    }

    return user
  }

  async getuserWithTelegramId(telegram_id: string) {
    const user = await this.userModel.findOne({
      telegram_id,
      is_deleted: false,
    })
    return user
  }

  async signUp(data: SignUpDTO) {
    const user = await this.userModel.findOneAndUpdate(
      {
        telegram_id: data.telegram_id,
        is_deleted: { $ne: true },
      },
      {
        $setOnInsert: {
          ...data,
          user_id: await this.generateUserId(),
        },
      },
      {
        upsert: true,
        new: true,
      },
    )

    await this.profileModel.findOneAndUpdate(
      { user: user._id },
      {
        user: user._id,
        first_name: data.first_name,
        last_name: data.last_name,
        app_lang: data.language,
      },
      {
        upsert: true,
        new: true,
      },
    )

    const access_token = await this.jwtService.signAsync({
      user: user._id,
    })

    return access_token
  }

  async signIn(data: SignInDTO) {
    const filter = {
      phone_number: data.phone_number,
      is_deleted: { $ne: true },
    }

    let user = await this.userModel.findOne(filter)

    if (!user) {
      user = await this.userModel.create({
        ...data,
        user_id: await this.generateUserId(),
      })
    }

    const access_token = await this.jwtService.signAsync({
      user: user._id,
    })

    return access_token
  }

  async signInWithTelegram(body: SignInWithTelegramDTO) {
    const telegram_id = body.init_data
      ? this.validateService.validateInitData(body.init_data)
      : body.telegram_id

    let user = await this.userModel.findOne({ telegram_id })

    if (!user) {
      user = await this.userModel.create({
        telegram_id,
        user_id: await this.generateUserId(),
      })
    } else if (user.is_deleted) {
      user.is_deleted = false
      user.deleted_at = null
      await user.save()
    }

    const access_token = await this.jwtService.signAsync({
      user: user._id,
    })

    return access_token
  }

  async loginWithTelegram(body: SignInWithTelegramDTO) {
    const telegram_id = body.init_data
      ? this.validateService.validateInitData(body.init_data)
      : body.telegram_id

    const user = await this.userModel.findOne({
      telegram_id,
      is_deleted: false,
    })

    if (!user) {
      return null
    }

    const access_token = await this.jwtService.signAsync({
      user: user._id,
    })

    return access_token
  }

  async hashPassword(password: string) {
    const hash = await bcrypt.hash(password, 12)

    return hash
  }

  async getAdminByPhone(phone: string) {
    const user = await this.adminModel
      .findOne({
        phone,
      })
      .select('+password')

    return user
  }

  async getUserWithPhone(phone: string) {
    const student = await this.userModel.findOne({
      phone_number: phone,
      is_deleted: false,
    })

    return student
  }

  async getUserAndChangePassword(email: string, password: string) {
    const student = await this.userModel.findOneAndUpdate(
      { email: email, is_deleted: false },
      { password },
      { new: true },
    )

    return student
  }

  async create(data: CreateUserDTO & { admin: AdminDocument }) {
    const user = new this.userModel({
      phone_number: data.phone_number,
      user_id: data.user_id ?? (await this.generateUserId()),
      created_by: data.admin._id,
      telegram_id: data?.telegram_id,
    })

    await user.save()

    await this.profileModel.findOneAndUpdate(
      { user: user._id },
      {
        user: user._id,
        first_name: data.first_name,
        last_name: data.last_name,
        avatar: data.avatar,
        birth_date: data.birth_date,
        company_name: data.company_name,
      },
      {
        upsert: true,
        new: true,
      },
    )

    return user
  }

  async generateUserId(): Promise<string> {
    const counter = await this.userModel.countDocuments()
    let next_number = counter + 1
    let user_id = `GS-${String(next_number).padStart(4, '0')}`

    let exists = await this.userModel.findOne({ user_id })

    while (exists) {
      next_number++
      user_id = `GS-${String(next_number).padStart(4, '0')}`
      exists = await this.userModel.findOne({ user_id })
    }

    return user_id
  }
}
