import { SetMetadata } from '@nestjs/common'

import { Action, Module } from '../enums/role.enum'

export const PERMISSION_KEY = 'permission'
export const Permission = (module: Module, action: Action) =>
  SetMetadata(PERMISSION_KEY, { module, action })
