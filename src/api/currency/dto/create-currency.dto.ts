import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator'

export class CreateCurrencyDTO {
  @IsString()
  @IsNotEmpty()
  name: string

  @IsString()
  @IsNotEmpty()
  code: string

  @IsNumber()
  @IsNotEmpty()
  rate_to_uzs: number
}

export class UpdateCurrencyDTO {
  @IsString()
  @IsOptional()
  name: string

  @IsString()
  @IsOptional()
  code: string

  @IsNumber()
  @IsOptional()
  rate_to_uzs: number
}
