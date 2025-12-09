import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { ParseObjectIdPipe } from 'nestjs-object-id'

import { UserDocument } from 'src/models/user.schema'

import { FirebaseService } from 'src/services/firebase.service'

import { ResponseDTO } from 'src/common/decarators/response.decarator'
import { User } from 'src/common/decarators/user.decarator'
import { Topic } from 'src/common/enums/notification.enum'

import { NotificationService } from '../notification/notification.service'
import {
  CreateProfileDTO,
  CreateUserDeleteReasonDTO,
  UpdateUserlangDTO,
} from './dto/create-profile.dto'
import { ProfileResponseDTO } from './dto/profile-response.dto'
import { UpdateProfileDTO } from './dto/update-profile.dto'
import { ProfileService } from './profile.service'

@ApiBearerAuth()
@ApiTags('Profile')
@Controller('/api/profile')
export class ProfileController {
  constructor(
    private readonly profileService: ProfileService,
    private readonly notificationService: NotificationService,
    private readonly firebaseService: FirebaseService,
  ) {}

  @Get('/')
  @ApiOperation({ summary: 'Get user profile' })
  @ResponseDTO(ProfileResponseDTO)
  async get(@User() user: UserDocument) {
    const user_info = await this.profileService.get(user)

    return { data: user_info }
  }

  @Get('/:id')
  @ApiOperation({ summary: 'Get user profile by id' })
  async getById(@Param('id', ParseObjectIdPipe) id: string) {
    const profile = await this.profileService.getProfileById(id)
    return { data: profile }
  }

  @Post('/')
  @ApiOperation({ summary: 'Create user profile' })
  @ResponseDTO(ProfileResponseDTO)
  async create(@User() user: UserDocument, @Body() body: CreateProfileDTO) {
    const profile = await this.profileService.update(user, body)

    return { data: profile }
  }

  @Put('/')
  @ApiOperation({ summary: 'Update user profile' })
  @ResponseDTO(ProfileResponseDTO)
  async update(@User() user: UserDocument, @Body() body: UpdateProfileDTO) {
    const profile = await this.profileService.update(user, body)

    return { data: { ...profile.toJSON(), phone_number: user.phone_number } }
  }

  @Put('/change-language')
  @ApiOperation({ summary: 'Update user language' })
  async updateLanguage(
    @User() user: UserDocument,
    @Body() body: UpdateUserlangDTO,
  ) {
    const old_profile = await this.profileService.get(user)
    const old_lang = old_profile.app_lang

    const profile = await this.profileService.updateProfileLanguage(
      user._id,
      body.app_lang,
    )

    const token = await this.notificationService.getUserNotificationToken(
      user._id,
    )

    if (token) {
      const old_topic = old_lang === 'uz' ? Topic.GLOBAL_UZ : Topic.GLOBAL_RU
      await this.firebaseService.unsubscribeFromTopic(
        token.notification_token,
        old_topic,
      )

      const new_topic =
        body.app_lang === 'uz' ? Topic.GLOBAL_UZ : Topic.GLOBAL_RU
      await this.firebaseService.subscribeToTopic(
        token.notification_token,
        new_topic,
      )
    }

    return { data: profile }
  }

  @Delete('/')
  @ApiOperation({ summary: 'Delete user profile' })
  async delete(
    @User() user: UserDocument,
    @Body() body: CreateUserDeleteReasonDTO,
  ) {
    await this.profileService.softDelete(user._id, body)

    return { data: 'deleted successfully' }
  }
}
