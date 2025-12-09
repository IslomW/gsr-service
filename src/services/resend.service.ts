import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Resend } from 'resend'

@Injectable()
export class ResendService {
  private resend: Resend
  private resend_api: string

  constructor(private configService: ConfigService) {
    this.resend_api = this.configService.get<string>('resend_api')
    this.resend = new Resend(this.resend_api)
  }

  async sendEmail(to: string, text: string): Promise<void> {
    const { data, error } = await this.resend.emails.send({
      from: 'Bright Future <no-reply@mail.glmv.dev>',
      to: [to],
      subject: 'Bright Future',
      html: `<strong>Tasdiqlash kodingiz: ${text}</strong>`,
    })
    if (error) {
      return console.error({ error })
    }
    console.log({ data })
  }
}
