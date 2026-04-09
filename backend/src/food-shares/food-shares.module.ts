import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FoodShare } from './food-share.entity';
import { FoodSharesController } from './food-shares.controller';
import { FoodSharesService } from './food-shares.service';

@Module({
  imports: [TypeOrmModule.forFeature([FoodShare])],
  controllers: [FoodSharesController],
  providers: [FoodSharesService],
})
export class FoodSharesModule {}

