import { IsString } from 'class-validator'

export class AdminLoginDTO {
  @IsString()
  phone: string

  @IsString()
  password: string
}
