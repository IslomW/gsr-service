import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common'
import { NotFoundException } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger'

import { AdminDocument } from 'src/models/admin.schema'

import { Permission } from 'src/common/decarators/permission.decorator'
import { ResponseDTO } from 'src/common/decarators/response.decarator'
import { User } from 'src/common/decarators/user.decarator'
import { Action, Module } from 'src/common/enums/role.enum'
import { UserStatus } from 'src/common/enums/user-status.enum'
import { PermissionGuard } from 'src/common/guards/permission.guard'

import { AdminService } from '../admin/admin.service'
import { AuthService } from '../auth/auth.service'
import { CreateUserDTO } from './dto/create-user.dto'
import { UpdateUserDTO } from './dto/update-user.dto'
import { UserResponseDTO } from './dto/user-response.dto'
import { UserService } from './user.service'

@UseGuards(PermissionGuard)
@ApiBearerAuth()
@ApiTags('User')
@Controller('/api/users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService,
    private readonly adminService: AdminService,
  ) {}

  @Get('/user-deletion-reason')
  @Permission(Module.USERS, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get all user deletion reason' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getAllUserDeletionReason(@Query() query: Record<string, any>) {
    const { data, pagination } =
      await this.userService.getAllUserDeletionReason(query)
    return { data, pagination }
  }

  @Get('/archived')
  @Permission(Module.ARCHIVE, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get all archived users' })
  @ResponseDTO(UserResponseDTO, { isArray: true })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by user_id or phone_number',
  })
  async getAllArchived(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    const parsed_page = page ? parseInt(page, 10) : 1
    const parsed_limit = limit ? parseInt(limit, 10) : 10

    const { data, pagination } = await this.userService.getAll(
      parsed_page,
      parsed_limit,
      search,
      true,
    )
    return { data, pagination }
  }

  @Get('/')
  @Permission(Module.USERS, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get all users' })
  @ResponseDTO(UserResponseDTO, { isArray: true })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by user_id or phone_number',
  })
  async getAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    const parsed_page = page ? parseInt(page, 10) : 1
    const parsed_limit = limit ? parseInt(limit, 10) : 10

    const { data, pagination } = await this.userService.getAll(
      parsed_page,
      parsed_limit,
      search,
      false,
    )
    return { data, pagination }
  }

  @Post('/')
  @Permission(Module.USERS, Action.CAN_ADD)
  @ApiOperation({ summary: 'Create user' })
  async create(@User() admin: AdminDocument, @Body() data: CreateUserDTO) {
    const existing_user = await this.authService.getUserWithPhone(
      data.phone_number,
    )

    if (existing_user) {
      throw new BadRequestException('User already exists')
    }

    const user = await this.authService.create({ ...data, admin })

    return { data: user }
  }

  @Get('/:id/balance')
  @Permission(Module.USERS, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get user balance' })
  async getBalance(@Param('id') id: string) {
    const user_exists = await this.userService.getById(id)

    if (!user_exists) {
      throw new NotFoundException('User not found')
    }

    const data = await this.userService.getBalance(id)

    return { ...data, user_id: user_exists.user_id }
  }

  @Put('/:id')
  @Permission(Module.USERS, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Update user' })
  async update(@Param('id') id: string, @Body() data: UpdateUserDTO) {
    const user_exists = await this.userService.getById(id)

    if (!user_exists) {
      throw new NotFoundException('User not found')
    }

    if (data.created_by && !(await this.adminService.get(data.created_by))) {
      throw new NotFoundException('Admin not found')
    }

    if (data.user_id) {
      const user_with_same_id = await this.userService.findOne({
        user_id: data.user_id,
        _id: { $ne: id },
      })

      if (user_with_same_id) {
        throw new BadRequestException('User ID already exists')
      }
    }

    if (data.phone_number) {
      const existing_user = await this.authService.getUserWithPhone(
        data.phone_number,
      )
      if (existing_user && existing_user._id.toString() !== id) {
        throw new BadRequestException('Phone number already exists')
      }
    }

    return await this.userService.update(id, data)
  }

  @Put('/:user_id/verify')
  @Permission(Module.USERS, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Verify user' })
  @ResponseDTO(UserResponseDTO)
  async verifyUser(@User() admin: AdminDocument, @Param('user_id') id: string) {
    const user = await this.userService.verifyUserOrUnverifyUser(
      id,
      UserStatus.VERIFIED,
      admin._id,
    )

    return { data: user }
  }

  @Put('/:user_id/unverify')
  @Permission(Module.USERS, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Unverify user' })
  @ResponseDTO(UserResponseDTO)
  async unverifyUser(
    @User() admin: AdminDocument,
    @Param('user_id') id: string,
  ) {
    const user = await this.userService.verifyUserOrUnverifyUser(
      id,
      UserStatus.NOTVERIFIED,
      admin._id,
    )

    return { data: user }
  }

  @Delete('/hard-delete/:id')
  @Permission(Module.USERS, Action.CAN_DELETE)
  @ApiOperation({ summary: 'Delete user' })
  async delete(@Param('id') id: string) {
    const user = await this.userService.delete(id)

    return { data: user }
  }

  @Delete('/soft-delete/:id')
  @Permission(Module.ARCHIVE, Action.CAN_DELETE)
  async softDelete(@Param('id') id: string) {
    const user = await this.userService.softDelete(id, true)

    return { data: user }
  }

  @Delete('/unarchive/:id')
  @Permission(Module.ARCHIVE, Action.CAN_DELETE)
  async unArchive(@Param('id') id: string) {
    const user = await this.userService.softDelete(id, false)

    return { data: user }
  }
}
