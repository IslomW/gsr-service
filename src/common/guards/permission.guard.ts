import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { Request } from 'express'

import { PERMISSION_KEY } from '../decarators/permission.decorator'
import { Action, Module, Role } from '../enums/role.enum'
import { PermissionsMatrix } from '../utils/permission.matrix'
import { TokenDto } from './role.guard'

@Injectable()
// we can declare this guard on main.ts to use globally.
export class PermissionGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const permission = this.reflector.getAllAndOverride<{
      module: Module
      action: Action
    }>(PERMISSION_KEY, [context.getHandler(), context.getClass()])

    if (!permission) return true // this condition may return true. It depends you business logic

    const { module, action } = permission

    const request = context.switchToHttp().getRequest<Request>()
    const user = request['user'] as TokenDto

    if (user.role === Role.SUPERADMIN) return true

    const allowed_roles = PermissionsMatrix[module]?.[action]
    return allowed_roles?.includes(user.role) ?? false
  }
}
