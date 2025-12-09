import { IsString } from 'class-validator'

export class ResetPasswordDTO {
  @IsString()
  email: string

  @IsString()
  code_hash: string

  @IsString()
  new_password: string
}
