import { Action, Module, Role } from '../enums/role.enum'

export const PermissionsMatrix: Record<Module, Record<Action, Role[]>> = {
  [Module.STATISTICS]: {
    canView: [Role.ADMIN, Role.ACCOUNTANT],
    canAdd: [Role.ADMIN],
    canEdit: [Role.ADMIN],
    canDelete: [Role.ADMIN],
  },
  [Module.ORDER]: {
    canView: [
      Role.ADMIN,
      Role.LOGIST,
      Role.ACCOUNTANT,
      Role.MANAGER,
      Role.WAREHOUSE_MANAGER,
    ],
    canAdd: [
      Role.ADMIN,
      Role.LOGIST,
      Role.ACCOUNTANT,
      Role.MANAGER,
      Role.WAREHOUSE_MANAGER,
    ],
    canEdit: [Role.ADMIN, Role.LOGIST, Role.ACCOUNTANT, Role.WAREHOUSE_MANAGER],
    canDelete: [Role.ADMIN, Role.LOGIST, Role.WAREHOUSE_MANAGER],
  },
  [Module.WAREHOUSE]: {
    canView: [Role.ADMIN, Role.LOGIST, Role.MANAGER, Role.WAREHOUSE_MANAGER],
    canAdd: [Role.ADMIN, Role.LOGIST, Role.MANAGER],
    canEdit: [Role.ADMIN, Role.LOGIST],
    canDelete: [Role.ADMIN, Role.LOGIST, Role.WAREHOUSE_MANAGER],
  },
  [Module.USERS]: {
    canView: [
      Role.ADMIN,
      Role.LOGIST,
      Role.ACCOUNTANT,
      Role.MANAGER,
      Role.WAREHOUSE_MANAGER,
    ],
    canAdd: [Role.ADMIN, Role.LOGIST, Role.ACCOUNTANT, Role.MANAGER],
    canEdit: [Role.ADMIN, Role.LOGIST, Role.ACCOUNTANT],
    canDelete: [Role.ADMIN, Role.LOGIST],
  },
  [Module.TRANSPORT]: {
    canView: [Role.ADMIN, Role.LOGIST, Role.MANAGER],
    canAdd: [Role.ADMIN, Role.LOGIST],
    canEdit: [Role.ADMIN, Role.LOGIST],
    canDelete: [Role.ADMIN, Role.LOGIST],
  },
  [Module.PRICES]: {
    canView: [Role.ADMIN, Role.LOGIST, Role.ACCOUNTANT],
    canAdd: [Role.ADMIN, Role.LOGIST, Role.ACCOUNTANT],
    canEdit: [Role.ADMIN, Role.LOGIST, Role.ACCOUNTANT],
    canDelete: [Role.ADMIN, Role.LOGIST],
  },
  [Module.NOTIFICATIONS]: {
    canView: [Role.ADMIN, Role.LOGIST, Role.MANAGER],
    canAdd: [Role.ADMIN, Role.LOGIST, Role.MANAGER],
    canEdit: [Role.ADMIN, Role.LOGIST],
    canDelete: [Role.ADMIN, Role.LOGIST],
  },
  [Module.ARCHIVE]: {
    canView: [Role.ADMIN, Role.LOGIST, Role.ACCOUNTANT, Role.MANAGER],
    canAdd: [Role.ADMIN, Role.LOGIST, Role.ACCOUNTANT, Role.MANAGER],
    canEdit: [Role.ADMIN, Role.LOGIST, Role.ACCOUNTANT],
    canDelete: [Role.ADMIN, Role.LOGIST],
  },
  [Module.CASH]: {
    canView: [Role.ADMIN, Role.ACCOUNTANT],
    canAdd: [Role.ADMIN, Role.ACCOUNTANT],
    canEdit: [Role.ADMIN, Role.ACCOUNTANT],
    canDelete: [Role.ADMIN],
  },
  [Module.ADMIN]: {
    canView: [
      Role.ADMIN,
      Role.LOGIST,
      Role.ACCOUNTANT,
      Role.MANAGER,
      Role.WAREHOUSE_MANAGER,
    ],
    canAdd: [Role.ADMIN],
    canEdit: [Role.ADMIN],
    canDelete: [Role.ADMIN],
  },
  [Module.CURRENCY]: {
    canView: [Role.ADMIN, Role.ACCOUNTANT, Role.LOGIST],
    canAdd: [Role.ADMIN, Role.ACCOUNTANT, Role.LOGIST],
    canEdit: [Role.ADMIN, Role.ACCOUNTANT, Role.LOGIST],
    canDelete: [Role.ADMIN, Role.LOGIST],
  },
}
