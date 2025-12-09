import { IsOptional, IsString } from 'class-validator'

export class CreateWarehouseDTO {
  @IsString()
  receiver: string

  @IsString()
  short_name: string

  @IsString()
  @IsOptional()
  phone_number?: string

  @IsString()
  recieving_date: string

  @IsString()
  store_address: string

  @IsString()
  @IsOptional()
  wechat_id?: string
}
