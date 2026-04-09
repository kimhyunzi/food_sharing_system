import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FoodSharesModule } from './food-shares/food-shares.module';
import { FoodShare } from './food-shares/food-share.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql' as const,
        host:     configService.get<string>('DB_HOST',     'localhost'),
        port:     Number(configService.get<string>('DB_PORT', '3306')),
        username: configService.get<string>('DB_USERNAME', 'root'),
        password: configService.get<string>('DB_PASSWORD', 'root'),
        database: configService.get<string>('DB_NAME',     'food_share'),
        entities: [FoodShare],
        // 개발 환경에서만 synchronize 허용, 운영에서는 반드시 false
        synchronize: configService.get<string>('NODE_ENV') !== 'production',
        // synchronize가 테이블을 drop하지 않도록 명시
        dropSchema: false,
      }),
    }),
    FoodSharesModule,
  ],
})
export class AppModule {}