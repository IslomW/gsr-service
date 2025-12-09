import { Injectable } from '@nestjs/common'
import axios, { AxiosRequestConfig } from 'axios'

@Injectable()
export class SmsService {
  private readonly apiUrl = 'https://send.smsxabar.uz/broker-api/send'
  private readonly originator = '3700'

  private getAuthHeader(): string {
    const credentials = `${process.env.PLAYMOBILE_LOGIN}:${process.env.PLAYMOBILE_PASSWORD}`

    return `Basic ${Buffer.from(credentials).toString('base64')}`
  }

  private getPostData(message: string, phoneNumber: string): any {
    return {
      messages: [
        {
          recipient: phoneNumber,
          'message-id': new Date().getTime().toString(),
          sms: {
            originator: this.originator,
            content: {
              text: `GSR Logistics ilovasida ro'yxatdan o'tish uchun tasdiqlash kod: ${message}`,
            },
          },
        },
      ],
    }
  }

  async sendMessage(message: string, phoneNumber: string): Promise<void> {
    const post_data = this.getPostData(message, phoneNumber)
    const config: AxiosRequestConfig = {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Authorization: this.getAuthHeader(),
      },
    }
    const response = await axios.post(this.apiUrl, post_data, config)
    console.log(response.data)
  }
}
