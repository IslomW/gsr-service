import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { ParseObjectIdPipe } from 'nestjs-object-id'

import { Permission } from 'src/common/decarators/permission.decorator'
import { ResponseDTO } from 'src/common/decarators/response.decarator'
import { Action, Module } from 'src/common/enums/role.enum'
import { PermissionGuard } from 'src/common/guards/permission.guard'

import { CreateWarehouseDTO } from './dto/create-warehouse.dto'
import { ResponseWarehouseDTO } from './dto/response-warehouse.dto'
import { UpdateWarehouseDTO } from './dto/update-warehouse.dto'
import { WarehouseService } from './warehouse.service'

@UseGuards(PermissionGuard)
@ApiBearerAuth()
@ApiTags('Warehouses')
@Controller('api/warehouse')
export class WarehouseController {
  constructor(private warehouseService: WarehouseService) {}

  @Get('/all')
  @ApiOperation({ summary: 'Get warehouse info' })
  @ResponseDTO(ResponseWarehouseDTO)
  async getAll(@Query() query: Record<string, any>) {
    const { warehouse_info, pagination_info } =
      await this.warehouseService.getAll(query)

    return { data: warehouse_info, pagination: pagination_info }
  }

  @Get('/')
  @ApiOperation({ summary: 'Get warehouse info' })
  @ResponseDTO(ResponseWarehouseDTO)
  async get() {
    const warehouse_info = await this.warehouseService.getOne()

    return { data: warehouse_info }
  }

  @Get('/:id')
  @ApiOperation({ summary: 'Get warehouse info by id' })
  @ResponseDTO(ResponseWarehouseDTO)
  async getOne(@Param('id', ParseObjectIdPipe) id: string) {
    const warehouse_info = await this.warehouseService.get(id)

    return { data: warehouse_info }
  }

  @Post('/')
  @Permission(Module.WAREHOUSE, Action.CAN_ADD)
  @ApiOperation({ summary: 'Update warehouse info' })
  @ResponseDTO(ResponseWarehouseDTO)
  async create(@Body() body: CreateWarehouseDTO) {
    const warehouse_inofo = await this.warehouseService.create(body)

    return { data: warehouse_inofo }
  }

  @Put('/:id')
  @Permission(Module.WAREHOUSE, Action.CAN_EDIT)
  @ApiOperation({ summary: 'Update warehouse info' })
  @ResponseDTO(ResponseWarehouseDTO)
  async update(
    @Body() body: UpdateWarehouseDTO,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    const warehouse_inofo = await this.warehouseService.update(body, id)

    return { data: warehouse_inofo }
  }

  @Delete('/:id')
  @Permission(Module.WAREHOUSE, Action.CAN_DELETE)
  @ApiOperation({ summary: 'Delete warehouse info' })
  @ResponseDTO(ResponseWarehouseDTO)
  async delete(@Param('id', ParseObjectIdPipe) id: string) {
    const warehouse_inofo = await this.warehouseService.delete(id)

    return { data: warehouse_inofo }
  }
}
