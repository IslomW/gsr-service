import { BadRequestException, Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as crypto from 'crypto'

@Injectable()
export class ValidateService {
  constructor(private readonly configService: ConfigService) {}

  validateInitData(initData: string): string {
    const BOT_TOKEN = this.configService.getOrThrow<string>('BOT_TOKEN')
    const params = new URLSearchParams(initData)
    const data: Record<string, string> = {}
    let received_hash = ''

    for (const [key, value] of params.entries()) {
      if (key === 'hash') {
        received_hash = value
      } else {
        data[key] = value
      }
    }

    const data_check_string = Object.keys(data)
      .sort()
      .map((key) => `${key}=${data[key]}`)
      .join('\n')

    const secret_key = crypto
      .createHmac('sha256', 'WebAppData')
      .update(BOT_TOKEN)
      .digest()

    const generated_hash = crypto
      .createHmac('sha256', secret_key)
      .update(data_check_string)
      .digest('hex')

    if (generated_hash !== received_hash) {
      throw new BadRequestException('Invalid init data hash')
    }

    const current_time = Math.floor(Date.now() / 1000)
    const auth_date = Number(data.auth_date)

    if (!auth_date || isNaN(auth_date) || current_time - auth_date > 86400) {
      throw new BadRequestException('Init data is outdated')
    }

    try {
      const user = JSON.parse(data.user)
      if (!user.id) throw new Error('Missing user ID')
      return user.id.toString()
    } catch {
      throw new BadRequestException('Invalid user data')
    }
  }
}
