import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { CreateFoodShareDto } from './dto/create-food-share.dto';
import { QueryFoodShareDto } from './dto/query-food-share.dto';
import { FoodSharesService } from './food-shares.service';

@Controller('food-shares')
export class FoodSharesController {
  constructor(private readonly foodSharesService: FoodSharesService) {}

  @Get()
  findAll(@Query() query: QueryFoodShareDto) {
    return this.foodSharesService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.foodSharesService.findOne(id);
  }

  @Post()
  create(@Body() createFoodShareDto: CreateFoodShareDto) {
    return this.foodSharesService.create(createFoodShareDto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: 'active' | 'done',
  ) {
    return this.foodSharesService.updateStatus(id, status);
  }
}