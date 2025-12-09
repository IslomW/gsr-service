import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document, HydratedDocument } from 'mongoose'

export type FileDocument = HydratedDocument<File>

@Schema()
export class File extends Document {
  @Prop({ required: true })
  file_name: string

  @Prop({ required: true })
  url: string
}

export const FileSchema = SchemaFactory.createForClass(File)
