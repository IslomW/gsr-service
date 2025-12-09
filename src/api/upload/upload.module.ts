import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ServeStaticModule } from '@nestjs/serve-static'
import { path } from 'app-root-path'

import { File, FileSchema } from 'src/models/file.schema'

import { MinioService } from 'src/services/minio.service'

import { UploadController } from './upload.controller'
import { UploadService } from './upload.service'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: File.name, schema: FileSchema }]),
    ServeStaticModule.forRoot({
      rootPath: `${path}/uploads`,
      serveRoot: '/uploads',
    }),
  ],
  controllers: [UploadController],
  providers: [UploadService, MinioService],
  exports: [UploadService],
})
export class UploadModule {}
