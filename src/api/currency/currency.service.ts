import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'

import { Currency, CurrencyDocument } from 'src/models/currency.schema'

import { CurrencyCode } from 'src/common/enums/currency.enum'

import { CreateCurrencyDTO, UpdateCurrencyDTO } from './dto/create-currency.dto'

@Injectable()
export class CurrencyService {
  constructor(
    @InjectModel(Currency.name)
    private readonly currencyModel: Model<CurrencyDocument>,
  ) {}

  async create(createDto: CreateCurrencyDTO): Promise<Currency> {
    const created = new this.currencyModel(createDto)
    return created.save()
  }

  async findAll(): Promise<Currency[]> {
    return await this.currencyModel.find().exec()
  }

  async findOne(id: string): Promise<Currency> {
    const currency = await this.currencyModel.findOne({ _id: id }).exec()

    return currency
  }

  async findByCode(code: string): Promise<Currency> {
    const currency = await this.currencyModel.findOne({ code }).exec()

    return currency
  }

  async updateRate(
    id: string,
    updateDto: UpdateCurrencyDTO,
  ): Promise<Currency> {
    const updated = await this.currencyModel
      .findOneAndUpdate(
        { _id: id },
        { rate_to_uzs: updateDto.rate_to_uzs },
        { new: true },
      )
      .exec()

    return updated
  }

  async remove(id: string): Promise<Currency> {
    return await this.currencyModel.findOneAndDelete({ _id: id }).exec()
  }

  async convertCurrencyToUZS(code: string, amount: number): Promise<number> {
    const { rate_to_uzs } = await this.currencyModel.findOne({ code })
    return amount * rate_to_uzs
  }

  async convertUZSToCurrency(
    code: string,
    amountInCurrency: number,
  ): Promise<number> {
    const { rate_to_uzs } = await this.currencyModel.findOne({ code })
    return amountInCurrency / rate_to_uzs
  }

  convertUZSToUSD = async (amount: number): Promise<number> => {
    const { rate_to_uzs } = await this.currencyModel.findOne({
      code: CurrencyCode.USD,
    })
    return amount / rate_to_uzs
  }
}
