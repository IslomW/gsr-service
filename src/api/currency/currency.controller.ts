import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  Param,
  ParseFloatPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { ParseObjectIdPipe } from 'nestjs-object-id'

import { Permission } from 'src/common/decarators/permission.decorator'
import { ResponseDTO } from 'src/common/decarators/response.decarator'
import { Action, Module } from 'src/common/enums/role.enum'
import { PermissionGuard } from 'src/common/guards/permission.guard'

import { CurrencyService } from './currency.service'
import { CreateCurrencyDTO, UpdateCurrencyDTO } from './dto/create-currency.dto'
import { ResponseCurrencyDTO } from './dto/response-currency.dto'

@UseGuards(PermissionGuard)
@ApiBearerAuth()
@ApiTags('Currency')
@Controller('/api/currencies')
export class CurrencyController {
  constructor(private readonly currencyService: CurrencyService) {}

  @Post()
  @Permission(Module.CURRENCY, Action.CAN_ADD)
  @ResponseDTO(ResponseCurrencyDTO)
  async create(@Body() createCurrencyDto: CreateCurrencyDTO) {
    const is_exist = await this.currencyService.findByCode(
      createCurrencyDto.code,
    )
    if (is_exist) throw new ConflictException('Currency already exists')

    const data = await this.currencyService.create(createCurrencyDto)

    return { data }
  }

  @Get()
  @Permission(Module.CURRENCY, Action.CAN_VIEW)
  @ResponseDTO(ResponseCurrencyDTO, { isArray: true })
  async findAll() {
    const data = await this.currencyService.findAll()

    return { data }
  }

  @Get(':id')
  @Permission(Module.CURRENCY, Action.CAN_VIEW)
  @ResponseDTO(ResponseCurrencyDTO)
  async findOne(@Param('id', ParseObjectIdPipe) id: string) {
    const data = await this.currencyService.findOne(id)

    return { data }
  }

  @Put(':id')
  @Permission(Module.CURRENCY, Action.CAN_EDIT)
  @ResponseDTO(ResponseCurrencyDTO)
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() updateDto: UpdateCurrencyDTO,
  ) {
    const data = await this.currencyService.updateRate(id, updateDto)

    return { data }
  }

  @Delete(':id')
  @Permission(Module.CURRENCY, Action.CAN_DELETE)
  @ResponseDTO(ResponseCurrencyDTO)
  async remove(@Param('id', ParseObjectIdPipe) id: string) {
    const data = await this.currencyService.remove(id)

    return { data }
  }

  @Get(':code/to-uzs')
  @Permission(Module.CURRENCY, Action.CAN_VIEW)
  async convertCurrencyToUZS(
    @Param('code') code: string,
    @Query('amount', ParseFloatPipe) amount: number,
  ) {
    return await this.currencyService.convertCurrencyToUZS(code, amount)
  }

  @Get(':code/from-uzs')
  @Permission(Module.CURRENCY, Action.CAN_VIEW)
  async convertUZSToCurrency(
    @Param('code') code: string,
    @Query('amount', ParseFloatPipe) amount: number,
  ) {
    return await this.currencyService.convertUZSToCurrency(code, amount)
  }
}
