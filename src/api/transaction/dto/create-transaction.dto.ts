import { Transform, Type } from 'class-transformer'
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator'
import { Types } from 'mongoose'
import { IsObjectId } from 'nestjs-object-id'

import { CurrencyCode } from 'src/common/enums/currency.enum'
import { PaymentMethod } from 'src/common/enums/transaction.enum'

export class CreateTransactionDTO {
  @IsObjectId()
  @IsNotEmpty()
  @Transform(({ obj }) => new Types.ObjectId(obj.batch))
  batch: Types.ObjectId

  @IsObjectId()
  @IsNotEmpty()
  @Transform(({ obj }) => new Types.ObjectId(obj.user))
  user: Types.ObjectId

  @IsNumber()
  @IsPositive()
  amount: number

  @IsNotEmpty()
  @IsEnum(CurrencyCode)
  currency: CurrencyCode

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  date?: Date

  @IsOptional()
  @IsString()
  received_by?: string

  @IsOptional()
  @IsEnum(PaymentMethod)
  payment_method?: PaymentMethod
}
