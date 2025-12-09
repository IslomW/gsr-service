import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import * as bcrypt from 'bcryptjs'
import { Model } from 'mongoose'

import { Admin, AdminDocument } from 'src/models/admin.schema'

import { Role } from 'src/common/enums/role.enum'
import { APIFeatures } from 'src/common/utils/api-features'

import { AdminLastLoginTimeDTO, CreateAdminDTO } from './dto/create-admin.dto'
import { UpdateAdminDTO } from './dto/update-admin.dto'

@Injectable()
export class AdminService {
  constructor(@InjectModel(Admin.name) private adminModel: Model<Admin>) {}

  async create(data: CreateAdminDTO) {
    const { password, ...rest } = data

    const hashed_password = await this.hashPassword(password)

    const create_admin = await this.adminModel.create({
      password: hashed_password,
      ...rest,
    })

    return create_admin
  }

  async getAll(query: Record<string, any>) {
    const features = new APIFeatures(
      this.adminModel.find({ role: { $ne: Role.SUPERADMIN } }),
      query,
    )
      .filter()
      .sorting()
      .pagination()

    const admins = await features.mongoose_query

    const pagination_info = await features.getPaginationInfo()

    return { admins, pagination_info }
  }

  async get(id: string) {
    const admin = await this.adminModel.findById(id)

    return admin
  }

  async update(id: string, data: UpdateAdminDTO) {
    const { password, ...rest } = data

    let hashed_password: string
    if (password) {
      hashed_password = await this.hashPassword(password)
    }

    const update_admin = await this.adminModel.findByIdAndUpdate(
      id,
      {
        password: hashed_password,
        ...rest,
      },
      { new: true },
    )

    return update_admin
  }

  async delete(id: string) {
    return await this.adminModel.findByIdAndDelete(id)
  }

  async hashPassword(password: string) {
    const hash = await bcrypt.hash(password, 12)

    return hash
  }

  async getAdminMe(admin: AdminDocument) {
    const admins = await this.adminModel.find({
      _id: admin._id,
      is_deleted: false,
    })

    return admins
  }

  async updatelastLoginTime(admin: string, data: AdminLastLoginTimeDTO) {
    return this.adminModel.findByIdAndUpdate(admin, {
      last_login_time: data.last_login_time,
    })
  }

  async findByPhone(phone: string) {
    return await this.adminModel.findOne({ phone })
  }
}
