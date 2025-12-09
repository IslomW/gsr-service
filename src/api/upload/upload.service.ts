import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { path as root_path } from 'app-root-path'
import { ensureDir, writeFile } from 'fs-extra'
import { Model } from 'mongoose'
import * as path from 'path'
import { v4 as uuidv4 } from 'uuid'

import { File, FileDocument } from 'src/models/file.schema'

import { FileResponseDTO } from './dto/file-response.dto'

@Injectable()
export class UploadService {
  constructor(
    @InjectModel(File.name) private readonly fileModel: Model<FileDocument>,
  ) {}

  async upload(file: Express.Multer.File, folder: string = 'default') {
    const unique_id = uuidv4()
    const extension = path.extname(file.originalname)
    const file_name = `${unique_id}${extension}`
    const folder_path = path.join(root_path, 'uploads', folder)

    await ensureDir(folder_path)
    await writeFile(path.join(folder_path, file_name), file.buffer)

    const response: FileResponseDTO = {
      url: `/uploads/${folder}/${file_name}`,
      name: file.originalname,
    }

    return response
  }

  async saveFileMetadata(file_name: string, url: string) {
    const new_file = await this.fileModel.create({ file_name, url })
    return new_file
  }
}
