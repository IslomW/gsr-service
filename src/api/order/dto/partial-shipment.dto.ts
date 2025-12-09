import { IsNumber, Min } from 'class-validator'

export class CreatePartialShipmentDTO {
  @IsNumber()
  @Min(1)
  box_count: number
}
