import {
  BadRequestException,
  Body,
  Controller,
  NotFoundException,
  Post,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import * as bcrypt from 'bcryptjs'

import { OTPDocument } from 'src/models/otp.schema'

import { SmsService } from 'src/services/sms.service'

import { Public } from 'src/common/decarators/public.decarator'
import { ResponseDTO } from 'src/common/decarators/response.decarator'

import { AuthService } from './auth.service'
import { AdminLoginDTO } from './dto/adminlogin.dto'
import {
  OTPResponseDTO,
  SendOTPPhoneNumberDTO,
  VerifyOtpDTO,
} from './dto/otp.dto'
import {
  SignInDTO,
  SignInResponseDTO,
  SignInWithTelegramDTO,
  SignUpDTO,
} from './dto/singin.dto'

@ApiTags('Auth')
@Controller('/api/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
    private readonly smsService: SmsService,
  ) {}

  @Public()
  @ApiOperation({ summary: 'Send OTP code to phone number' })
  @Post('/otp/phone-number')
  @ResponseDTO(OTPResponseDTO)
  async sendPhoneNumberOTP(@Body() { phone_number }: SendOTPPhoneNumberDTO) {
    const otp_code = this.authService.generateOTP()
    const code_hash = otp_code.code_hash
    const code = otp_code.code

    const otp: OTPDocument = await this.authService.createOTP({
      code,
      code_hash,
      phone_number,
    })

    try {
      await this.smsService.sendMessage(String(otp.code), phone_number)
    } catch (error) {
      console.log(error)
    }

    return { data: otp }
  }

  @Public()
  @Post('/verify-otp')
  @ApiOperation({ summary: 'Verify OTP code' })
  async verifyOtp(@Body() data: VerifyOtpDTO) {
    const otp = await this.authService.getOTP({
      code: data.code,
      code_hash: data.code_hash,
      phone_number: data.phone_number,
    })

    if (!otp) {
      throw new BadRequestException({
        statusCode: 400,
        error: 'INVALID_OTP',
        message: 'Invalid OTP code',
      })
    }

    await this.authService.deleteOTP(otp._id)

    return {
      message: 'OTP verified successfully',
      verified: true,
    }
  }

  @Public()
  @ApiOperation({ summary: 'Sign in with Telegram' })
  @Post('/signin/telegram')
  @ResponseDTO(SignInResponseDTO)
  async signInWithTelegram(@Body() body: SignInWithTelegramDTO) {
    const access_token = await this.authService.signInWithTelegram(body)

    return { data: { access_token } }
  }

  @Public()
  @ApiOperation({ summary: 'Login with Telegram' })
  @Post('/login/telegram')
  @ResponseDTO(SignInResponseDTO)
  async loginWithTelegram(@Body() body: SignInWithTelegramDTO) {
    const access_token = await this.authService.loginWithTelegram(body)

    return { data: { access_token } }
  }

  @Public()
  @ApiOperation({ summary: 'Sign up' })
  @Post('/signup')
  @ResponseDTO(SignInResponseDTO)
  async signUp(@Body() body: SignUpDTO) {
    const access_token = await this.authService.signUp(body)

    return {
      data: {
        access_token,
      },
    }
  }

  @Public()
  @ApiOperation({ summary: 'Sign in' })
  @Post('/signin')
  @ResponseDTO(SignInResponseDTO)
  async signIn(@Body() body: SignInDTO) {
    if (body.phone_number === '+998123456789' && body.code === 1234) {
      const access_token = await this.authService.signIn(body)
      return {
        data: {
          access_token,
        },
      }
    }

    const access_token = await this.authService.signIn(body)

    return {
      data: {
        access_token,
      },
    }
  }

  @Public()
  @ApiOperation({ summary: 'Admin login' })
  @Post('/admin/signin')
  @ResponseDTO(SignInResponseDTO)
  async adminLogin(@Body() body: AdminLoginDTO) {
    const user = await this.authService.getAdminByPhone(body.phone)

    if (!user) {
      throw new NotFoundException('Password or phone_number is incorrect')
    }

    const is_correct_password = await bcrypt.compare(
      body.password,
      user.password,
    )

    if (!is_correct_password) {
      throw new NotFoundException('Password or phone_number is incorrect')
    }

    const access_token = await this.jwtService.signAsync({
      user: user._id,
      role: user.role,
    })

    return { data: { access_token } }
  }
}
