import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'

import { Calculator, CalculatorDocument } from 'src/models/calculator.schema'

import { TransportType } from 'src/common/enums/batch.enum'

import { CalculateDTO } from './dto/calculate.dto'
import { CreateCalculatorDTO, PricingDTO } from './dto/create-calculator.dto'
import { UpdateCalculatorDTO } from './dto/update-calculator.dto'

@Injectable()
export class CalculatorService {
  constructor(
    @InjectModel(Calculator.name)
    private readonly calculatorModel: Model<CalculatorDocument>,
  ) {}

  async getAll() {
    const calculator = await this.calculatorModel.find()

    return calculator
  }

  async getAllForMobile() {
    const total = await this.calculatorModel
      .find()
      .sort({ created_at: -1 })
      .select('_id name_uz name_ru transport_type')

    return total
  }

  async get(id: string) {
    return this.calculatorModel.findById(id)
  }

  async create(data: CreateCalculatorDTO) {
    return this.calculatorModel.create(data)
  }

  async addPricing(calcultor_id: string, data: PricingDTO) {
    return this.calculatorModel.findByIdAndUpdate(
      calcultor_id,
      { $push: { pricing: data } },
      { new: true },
    )
  }

  async updatePricing(
    calculator_id: string,
    pricing_id: string,
    data: PricingDTO,
  ) {
    return this.calculatorModel.findOneAndUpdate(
      {
        _id: calculator_id,
        'pricing._id': pricing_id,
      },
      {
        $set: {
          'pricing.$.weight_range': data.weight_range,
          'pricing.$.unit': data.unit,
          'pricing.$.price': data.price,
          'pricing.$.dangerous_goods_price': data.dangerous_goods_price,
          'pricing.$.price_with_customs': data.price_with_customs,
        },
      },
      { new: true },
    )
  }

  async deletePricing(calculator_id: string, pricing_id: string) {
    return this.calculatorModel.findByIdAndUpdate(
      calculator_id,
      { $pull: { pricing: { _id: pricing_id } } },
      { new: true },
    )
  }

  async update(id: string, data: UpdateCalculatorDTO) {
    return this.calculatorModel.findByIdAndUpdate(id, data)
  }

  async delete(id: string) {
    return this.calculatorModel.findByIdAndDelete(id)
  }

  async calculate(data: CalculateDTO) {
    const transport_id =
      data.transport_type || new Types.ObjectId('67a98a74ff7f2cd93bc67074')
    const calculator = await this.calculatorModel
      .findOne({ _id: transport_id })
      .exec()

    if (!calculator) {
      throw new NotFoundException('Transport type not found')
    }

    const { pricing, transport_type } = calculator

    let price = 0

    if (transport_type === TransportType.AUTO) {
      if (!pricing || pricing.length === 0) {
        throw new NotFoundException(
          'No pricing rules available for auto transport',
        )
      }

      const average_weight = data.weight / data.volume

      // special price for kg
      if (average_weight > 1000) {
        const special_price = pricing.find((p) => p.weight_range === '1000')
        if (special_price) {
          price = average_weight * special_price.price
        } else {
          throw new NotFoundException('No pricing found for weight > 1000')
        }
      } else {
        // Prices for per cube
        const matched_price = pricing.find((p) => {
          const [min, max] = p.weight_range.split('-').map(Number)
          return average_weight >= min && average_weight <= max
        })
        if (matched_price) {
          price = data.volume * matched_price.price
        } else {
          throw new NotFoundException(
            `No pricing found for average weight: ${average_weight}`,
          )
        }
      }
    }

    return {
      total: price,
    }
  }
}
