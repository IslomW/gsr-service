import { Types } from 'mongoose'

import { BatchType } from '../enums/batch.enum'

export interface GenerateBatchNameInput {
  warehouse_id: Types.ObjectId
  created_time: Date
  transport_type: string
  batch_type: BatchType
}
