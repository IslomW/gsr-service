import { IsString } from 'class-validator'

export class CreateNotificationTokenDTO {
  @IsString()
  notification_token: string
}
