import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'

import { Currency, CurrencySchema } from 'src/models/currency.schema'

import { CurrencyController } from './currency.controller'
import { CurrencyService } from './currency.service'

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Currency.name,
        schema: CurrencySchema,
      },
    ]),
  ],
  providers: [CurrencyService],
  controllers: [CurrencyController],
  exports: [CurrencyService],
})
export class CurrencyModule {}
