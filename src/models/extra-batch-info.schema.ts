import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'

@Schema()
export class ExtraBatchInfo {
  @Prop()
  invoice_number?: string // for invoice

  @Prop()
  invoiced_date?: string // for invoice

  @Prop({ default: 0 })
  transportation_costs?: number // for invoice (gross_weight* 0.30$)

  @Prop({ default: 0 })
  transport_cost_in_cny?: number // for yearly report

  @Prop({ default: 0 })
  transport_cost_in_usd?: number // for yearly report

  @Prop({ default: 0 })
  border_cost?: number

  @Prop({ default: 0 })
  warehouse_cost?: number // warehouse, loader

  @Prop({ default: 0 })
  documents_cost?: number // declarant ...
}

export const ExtraBatchInfoSchema = SchemaFactory.createForClass(ExtraBatchInfo)
