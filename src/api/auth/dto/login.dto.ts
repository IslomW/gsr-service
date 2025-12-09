import { IsString } from 'class-validator'

export class LogInDTO {
  @IsString()
  phone_number: string
}
