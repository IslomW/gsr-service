import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { ParseObjectIdPipe } from 'nestjs-object-id'

import { Public } from 'src/common/decarators/public.decarator'
import { Roles } from 'src/common/decarators/role.decarator'
import { Role } from 'src/common/enums/role.enum'

import { CalculatorService } from './calculator.service'
import { CalculateDTO } from './dto/calculate.dto'
import { CreateCalculatorDTO, PricingDTO } from './dto/create-calculator.dto'
import { UpdateCalculatorDTO } from './dto/update-calculator.dto'

@ApiBearerAuth()
@ApiTags('Calculator')
@Controller('api/calculator')
export class CalculatorController {
  constructor(private readonly calculatorService: CalculatorService) {}

  @Public()
  @ApiOperation({ summary: 'Get all calculator for mobile' })
  @Get('/transport-type')
  async getAllForMobile() {
    const calculator = await this.calculatorService.getAllForMobile()

    return { data: calculator }
  }

  @Get('/')
  @ApiOperation({ summary: 'Get all calculator' })
  async getAll() {
    const calculator = await this.calculatorService.getAll()

    return { data: calculator }
  }

  @Get('/:id')
  @ApiOperation({ summary: 'Get calculator by id' })
  async get(@Param('id', ParseObjectIdPipe) id: string) {
    const calculator = await this.calculatorService.get(id)

    return { data: calculator }
  }

  @Public()
  @ApiOperation({ summary: 'Calculate price' })
  @Post('/calculate')
  async calculate(@Body() data: CalculateDTO) {
    const total_price = await this.calculatorService.calculate(data)

    return { data: total_price }
  }

  @Post('/')
  @ApiOperation({ summary: 'Create calculator' })
  @Roles(Role.ADMIN, Role.SUPERADMIN)
  async create(@Body() data: CreateCalculatorDTO) {
    const calculator = await this.calculatorService.create(data)

    return { data: calculator }
  }

  @Put('/:id')
  @ApiOperation({ summary: 'Update calculator' })
  @Roles(Role.ADMIN, Role.SUPERADMIN)
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() data: UpdateCalculatorDTO,
  ) {
    const calculator = await this.calculatorService.update(id, data)

    return { data: calculator }
  }

  @Put('/:id/add-pricing')
  @ApiOperation({ summary: 'Add pricing for calculator' })
  @Roles(Role.ADMIN, Role.SUPERADMIN, Role.ACCOUNTANT)
  async addPricing(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() data: PricingDTO,
  ) {
    const calculator = await this.calculatorService.addPricing(id, data)

    return { data: calculator }
  }

  @Put('/:id/update-pricing/:pricing_id')
  @ApiOperation({ summary: 'Update pricing for calculator' })
  @Roles(Role.ADMIN, Role.SUPERADMIN, Role.ACCOUNTANT)
  async updatePricing(
    @Param('id', ParseObjectIdPipe) id: string,
    @Param('pricing_id', ParseObjectIdPipe) pricing_id: string,
    @Body() data: PricingDTO,
  ) {
    const calculator = await this.calculatorService.updatePricing(
      id,
      pricing_id,
      data,
    )

    return { data: calculator }
  }

  @Delete('/:id/delete-pricing/:pricing_id')
  @ApiOperation({ summary: 'Delete pricing for calculator' })
  @Roles(Role.ADMIN, Role.SUPERADMIN, Role.ACCOUNTANT)
  async deletePricing(
    @Param('id', ParseObjectIdPipe) id: string,
    @Param('pricing_id', ParseObjectIdPipe) pricing_id: string,
  ) {
    const calculator = await this.calculatorService.deletePricing(
      id,
      pricing_id,
    )

    return { data: calculator }
  }

  @Delete('/:id')
  @ApiOperation({ summary: 'Delete calculator' })
  @Roles(Role.ADMIN, Role.SUPERADMIN, Role.ACCOUNTANT)
  async delete(@Param('id', ParseObjectIdPipe) id: string) {
    const calculator = await this.calculatorService.delete(id)

    return { data: calculator }
  }
}
