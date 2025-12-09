import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'

export type BannerDocument = HydratedDocument<Banner>

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class Banner {
  @Prop({
    type: {
      uz: String,
      ru: String,
    },
  })
  image_url: { uz: string; ru: string }

  @Prop({ default: 0 })
  order?: number
}

export const BannerSchema = SchemaFactory.createForClass(Banner)
