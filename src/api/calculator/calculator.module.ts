import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'

import { Calculator, CalculatorSchema } from 'src/models/calculator.schema'

import { CalculatorController } from './calculator.controller'
import { CalculatorService } from './calculator.service'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Calculator.name, schema: CalculatorSchema },
    ]),
  ],
  controllers: [CalculatorController],
  providers: [CalculatorService],
})
export class CalculatorModule {}
