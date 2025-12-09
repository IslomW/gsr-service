export enum Role {
  USER = 'user',
  ADMIN = 'admin',
  SUPERADMIN = 'superadmin',
  LOGIST = 'logist',
  ACCOUNTANT = 'accountant',
  WAREHOUSE_MANAGER = 'warehouse_manager',
  MANAGER = 'manager',
}

export enum Module {
  ORDER = 'ORDER',
  STATISTICS = 'STATISTICS',
  WAREHOUSE = 'WAREHOUSE',
  USERS = 'USERS',
  TRANSPORT = 'TRANSPORT',
  PRICES = 'PRICES',
  NOTIFICATIONS = 'NOTIFICATIONS',
  ARCHIVE = 'ARCHIVE',
  CASH = 'CASH',
  ADMIN = 'ADMIN',
  CURRENCY = 'CURRENCY',
}

export enum Action {
  CAN_VIEW = 'canView',
  CAN_ADD = 'canAdd',
  CAN_EDIT = 'canEdit',
  CAN_DELETE = 'canDelete',
}
