import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as Minio from 'minio'
import { v4 as uuidv4 } from 'uuid'

import { UploadService } from 'src/api/upload/upload.service'

@Injectable()
export class MinioService {
  private minioClient: Minio.Client
  private bucketName: string

  constructor(
    private configService: ConfigService,
    private uploadService: UploadService,
  ) {
    this.bucketName = this.configService.get<string>('MINIO_BUCKET_NAME')
    this.minioClient = new Minio.Client({
      endPoint: this.configService.get<string>('MINIO_ENDPOINT'),
      port: parseInt(this.configService.get<string>('MINIO_PORT'), 10),
      useSSL: this.configService.get<string>('MINIO_USE_SSL') === 'true',
      accessKey: this.configService.get<string>('MINIO_ACCESS_KEY'),
      secretKey: this.configService.get<string>('MINIO_SECRET_KEY'),
    })
  }

  async uploadFile(file: Express.Multer.File) {
    const meta_data = {
      'Content-Type': file.mimetype,
    }

    const unique_id = uuidv4()

    await this.minioClient.putObject(
      this.bucketName,
      unique_id,
      file.buffer,
      file.size,
      meta_data,
    )

    const url = `https://${this.configService.get<string>('MINIO_ENDPOINT')}/${this.bucketName}/${unique_id}`

    const saved_file = await this.uploadService.saveFileMetadata(unique_id, url)

    return {
      message: `File ${unique_id} uploaded successfully`,
      fileId: saved_file._id,
      url: url,
    }
  }
}
