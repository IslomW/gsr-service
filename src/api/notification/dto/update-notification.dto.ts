import { Transform, Type } from 'class-transformer'
import { IsEnum, IsOptional, IsString, ValidateNested } from 'class-validator'
import { Types } from 'mongoose'
import { IsObjectId } from 'nestjs-object-id'

import { Notification_type } from 'src/models/notification.schema'

class NotificationTextDTO {
  @IsString()
  @IsOptional()
  uz?: string

  @IsString()
  @IsOptional()
  ru?: string
}

export class UpdateNotificationDTO {
  @ValidateNested()
  @Type(() => NotificationTextDTO)
  @IsOptional()
  title?: NotificationTextDTO

  @ValidateNested()
  @Type(() => NotificationTextDTO)
  @IsOptional()
  body?: NotificationTextDTO

  @ValidateNested()
  @Type(() => NotificationTextDTO)
  @IsOptional()
  image?: NotificationTextDTO

  @IsOptional()
  @IsEnum(Notification_type)
  type?: Notification_type

  @IsObjectId()
  @Transform(({ obj }) => new Types.ObjectId(obj.entity_id))
  @IsOptional()
  entity_id?: Types.ObjectId
}
