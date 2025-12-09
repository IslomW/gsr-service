import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { ParseObjectIdPipe } from 'nestjs-object-id'

import { AdminDocument } from 'src/models/admin.schema'

import { Permission } from 'src/common/decarators/permission.decorator'
import { ResponseDTO } from 'src/common/decarators/response.decarator'
import { User } from 'src/common/decarators/user.decarator'
import { Action, Module } from 'src/common/enums/role.enum'
import { PermissionGuard } from 'src/common/guards/permission.guard'

import { WarehouseService } from '../warehouse/warehouse.service'
import { AdminService } from './admin.service'
import { AdminLastLoginTimeDTO, CreateAdminDTO } from './dto/create-admin.dto'
import { ResponseAdminDTO } from './dto/response-admin.dto'
import { UpdateAdminDTO } from './dto/update-admin.dto'

@UseGuards(PermissionGuard)
@ApiBearerAuth()
@ApiTags('Admin')
@Controller('api/admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private warehouseService: WarehouseService,
  ) {}

  @Get('/me')
  @Permission(Module.ADMIN, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get current admin' })
  @ResponseDTO(ResponseAdminDTO)
  async getMe(@User() admin: AdminDocument) {
    const single_admin = await this.adminService.getAdminMe(admin)

    return { data: single_admin }
  }

  @Get('/')
  @Permission(Module.ADMIN, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get all admins' })
  @ResponseDTO(ResponseAdminDTO, { isArray: true })
  async getAll(@Query() query: Record<string, any>) {
    const { admins, pagination_info: pagination } =
      await this.adminService.getAll(query)

    return { data: admins, pagination }
  }

  @Get('/:id')
  @Permission(Module.ADMIN, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get admin by id' })
  @ResponseDTO(ResponseAdminDTO)
  async get(@Param('id', ParseObjectIdPipe) id: string) {
    const admin = await this.adminService.get(id)
    if (!admin) {
      throw new NotFoundException()
    }

    return { data: admin }
  }

  @Post('/')
  @Permission(Module.ADMIN, Action.CAN_ADD)
  @ApiOperation({ summary: 'Create admin' })
  @ResponseDTO(ResponseAdminDTO)
  async create(@Body() body: CreateAdminDTO) {
    if (
      body.warehouse &&
      !(await this.warehouseService.get(body.warehouse.toString()))
    )
      throw new NotFoundException('Warehouse not found')

    const exists_admin = await this.adminService.findByPhone(body.phone)
    if (exists_admin) throw new ConflictException('Admin already exists')

    const admin = await this.adminService.create(body)

    return { data: admin }
  }

  @Put('/:id')
  @Permission(Module.ADMIN, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Update admin' })
  @ResponseDTO(ResponseAdminDTO)
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: UpdateAdminDTO,
  ) {
    if (
      body.warehouse &&
      !(await this.warehouseService.get(body.warehouse.toString()))
    )
      throw new NotFoundException('Warehouse not found')

    const new_admin = await this.adminService.update(id, body)

    return { data: new_admin }
  }

  @Put('/:id/last-login')
  @Permission(Module.ADMIN, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Update last login time' })
  @ResponseDTO(ResponseAdminDTO)
  async updateLastLogin(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: AdminLastLoginTimeDTO,
  ) {
    const admin = await this.adminService.updatelastLoginTime(id, body)

    if (!admin) {
      throw new NotFoundException()
    }

    return { data: admin }
  }

  @Delete('/:id')
  @Permission(Module.ADMIN, Action.CAN_DELETE)
  @ApiOperation({ summary: 'Delete admin' })
  async delete(
    @Param('id', ParseObjectIdPipe) id: string,
    @User() admin: AdminDocument,
  ) {
    const current_admin = await this.adminService.get(id)

    if (admin._id.equals(current_admin._id)) {
      throw new BadRequestException('Uzingni uzing chopolmiysan!')
    }

    return this.adminService.delete(id)
  }
}
