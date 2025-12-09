import {
  Body,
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
import { Types } from 'mongoose'
import { ParseObjectIdPipe } from 'nestjs-object-id'

import { UserDocument } from 'src/models/user.schema'

import { Permission } from 'src/common/decarators/permission.decorator'
import { ResponseDTO } from 'src/common/decarators/response.decarator'
import { User } from 'src/common/decarators/user.decarator'
import { Action, Module } from 'src/common/enums/role.enum'
import { PermissionGuard } from 'src/common/guards/permission.guard'

import { CreateNotificationTokenDTO } from './dto/create-notification-token.dto'
import { CreateNotificationDTO } from './dto/create-notification.dto'
import { NotificationResponseDTO } from './dto/notification-response.dto'
import { UpdateNotificationDTO } from './dto/update-notification.dto'
import { NotificationService } from './notification.service'

@UseGuards(PermissionGuard)
@ApiBearerAuth()
@ApiTags('Notifications')
@Controller('api/notification')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get('/all-token')
  @Permission(Module.NOTIFICATIONS, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get all notification token' })
  async getAllNotificationToken() {
    const notifications =
      await this.notificationService.getAllNotificationToken()

    return { data: notifications }
  }

  @Get('/all')
  @Permission(Module.NOTIFICATIONS, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get all notification' })
  @ResponseDTO(NotificationResponseDTO, { isArray: true })
  async getAllNotificationForAdmin() {
    const notifications =
      await this.notificationService.getAllNotificationForAdmin()

    return { data: notifications }
  }

  @Get('/')
  @Permission(Module.NOTIFICATIONS, Action.CAN_VIEW)
  @ApiOperation({ summary: 'Get all notifications' })
  @ResponseDTO(NotificationResponseDTO)
  async getAll(
    @User() user: UserDocument,
    @Query() query: Record<string, any>,
  ) {
    const { notifications, pagination_info } =
      await this.notificationService.getAll(user, query)

    return { data: notifications, pagination: pagination_info }
  }

  @Post('/subscribe')
  @Permission(Module.NOTIFICATIONS, Action.CAN_ADD)
  @ApiOperation({ summary: 'Subscribe to notifications' })
  async subscribe(
    @User() user: UserDocument,
    @Body() data: CreateNotificationTokenDTO,
  ) {
    return await this.notificationService.subscribe(user, data)
  }

  @Post('/unsubscribe')
  @Permission(Module.NOTIFICATIONS, Action.CAN_ADD)
  @ApiOperation({ summary: 'Unsubscribe from notifications' })
  async unsubscribe(
    @User() user: UserDocument,
    @Body() data: CreateNotificationTokenDTO,
  ) {
    return await this.notificationService.unsubscribe(user, data)
  }

  @Post('/send-with-bot')
  @Permission(Module.NOTIFICATIONS, Action.CAN_ADD)
  @ApiOperation({ summary: 'Send notification with bot' })
  @ResponseDTO(NotificationResponseDTO)
  async sendNotificationWith(@Body() data: CreateNotificationDTO) {
    const response =
      await this.notificationService.sendNotificationWithBot(data)

    return { data: response }
  }

  @Post('/send')
  @Permission(Module.NOTIFICATIONS, Action.CAN_ADD)
  @ApiOperation({ summary: 'Send notification' })
  @ResponseDTO(NotificationResponseDTO)
  async sendNotification(@Body() data: CreateNotificationDTO) {
    const response = await this.notificationService.sendNotification(data)

    return { data: response }
  }

  @Post('/:id/read')
  @Permission(Module.NOTIFICATIONS, Action.CAN_ADD)
  @ApiOperation({ summary: 'Mark notification as read' })
  @ResponseDTO(NotificationResponseDTO)
  async readNotification(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
    @User() user: UserDocument,
  ) {
    const result = await this.notificationService.markAsRead(id, user._id)

    return { data: result }
  }

  @Put('/:id')
  @Permission(Module.NOTIFICATIONS, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Update notification' })
  @ResponseDTO(NotificationResponseDTO)
  async update(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
    @Body() body: UpdateNotificationDTO,
  ) {
    const update_notification = await this.notificationService.update(id, body)

    if (!update_notification) {
      throw new NotFoundException()
    }

    return { data: update_notification }
  }

  @Delete('/:id')
  @Permission(Module.NOTIFICATIONS, Action.CAN_DELETE)
  @ApiOperation({ summary: 'Delete notification' })
  async delete(@Param('id', ParseObjectIdPipe) id: Types.ObjectId) {
    await this.notificationService.delete(id)

    return { data: null }
  }
}
