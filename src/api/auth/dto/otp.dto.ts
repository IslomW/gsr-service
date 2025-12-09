import { Expose } from 'class-transformer'
import { IsNotEmpty, IsNumber, IsString } from 'class-validator'

export class SendOTPPhoneNumberDTO {
  @IsString()
  phone_number: string
}

export class SendOTPPhoneEmailDTO {
  @IsString()
  email: string
}

export class OTPResponseDTO {
  @Expose()
  code_hash: string
}

export class VerifyOtpDTO {
  @IsString()
  @IsNotEmpty()
  phone_number: string

  @IsString()
  @IsNotEmpty()
  code_hash: string

  @IsNumber()
  @IsNotEmpty()
  code: number
}
