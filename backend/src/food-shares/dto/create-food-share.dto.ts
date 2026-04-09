import { Type } from 'class-transformer';
import { IsDateString, IsIn, IsLatitude, IsLongitude, IsOptional, IsString, Length } from 'class-validator';
import { FoodCategory } from '../food-share.entity';

const categories: FoodCategory[] = [
  // 채소류
  'carrot', 'onion', 'pepper', 'cabbage', 'potato',
  'greenonion', 'garlic', 'broccoli', 'mushroom', 'spinach',
  'cucumber', 'zucchini', 'radish',
  // 과일류
  'apple', 'banana', 'tomato', 'grape', 'strawberry', 'orange',
  // 육류/해산물
  'pork', 'chicken', 'fish', 'shrimp', 'egg',
  // 유제품
  'milk', 'cheese', 'butter',
  // 양념/소스류
  'soysauce', 'doenjang', 'gochujang', 'sesameol',
  // 기타
  'rice', 'noodle', 'tofu', 'bread',
];

export class CreateFoodShareDto {
  @IsIn(categories)
  category!: FoodCategory;

  @IsString()
  @Length(1, 100)
  itemName!: string;

  @IsString()
  @Length(1, 60)
  quantity!: string;

  @Type(() => Number)
  @IsLatitude()
  latitude!: number;

  @Type(() => Number)
  @IsLongitude()
  longitude!: number;

  @IsString()
  @Length(1, 120)
  contact!: string;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  description?: string;

  @IsOptional()
  @IsDateString()
  expirationDate?: string | null;
}