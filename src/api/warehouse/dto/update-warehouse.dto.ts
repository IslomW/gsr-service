import { IsOptional, IsString } from 'class-validator'

export class UpdateWarehouseDTO {
  @IsString()
  @IsOptional()
  receiver: string

  @IsString()
  @IsOptional()
  short_name: string

  @IsString()
  @IsOptional()
  phone_number?: string

  @IsString()
  @IsOptional()
  recieving_date?: string

  @IsString()
  @IsOptional()
  store_address?: string

  @IsString()
  @IsOptional()
  wechat_id?: string
}
