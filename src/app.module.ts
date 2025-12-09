import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { APP_GUARD } from '@nestjs/core'
import { JwtModule } from '@nestjs/jwt'
import { MongooseModule } from '@nestjs/mongoose'

import { AdminModule } from './api/admin/admin.module'
import { AuthGuard } from './api/auth/auth.guard'
import { AuthModule } from './api/auth/auth.module'
import { BatchModule } from './api/batch/batch.module'
import { CalculatorModule } from './api/calculator/calculator.module'
import { CurrencyModule } from './api/currency/currency.module'
import { OrderModule } from './api/order/order.module'
import { ProfileModule } from './api/profile/profile.module'
import { StatisticsModule } from './api/statistics/statistics.module'
import { TransactionModule } from './api/transaction/transaction.module'
import { UploadModule } from './api/upload/upload.module'
import { UserModule } from './api/user/user.module'
import { WarehouseModule } from './api/warehouse/warehouse.module'
import { RolesGuard } from './common/guards/role.guard'
import configuration from './config'
import { LoggerMiddleware } from './middlewares/request-logger'
import { SharedModule } from './shared/shared.module'

@Module({
  imports: [
    ConfigModule.forRoot(configuration),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (config: ConfigService) => ({
        uri: config.get('database.uri'),
        user: config.get('database.user'),
        pass: config.get('database.password'),
        dbName: config.get('database.name'),
      }),
      inject: [ConfigService],
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        global: true,
        secret: configService.get<string>('jwt_secret'),
      }),
      inject: [ConfigService],
      global: true,
    }),
    AuthModule,
    SharedModule,
    AdminModule,
    UploadModule,
    ProfileModule,
    UserModule,
    OrderModule,
    CalculatorModule,
    BatchModule,
    CurrencyModule,
    TransactionModule,
    WarehouseModule,
    StatisticsModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*')
  }
}
