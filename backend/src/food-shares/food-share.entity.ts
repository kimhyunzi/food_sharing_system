import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type FoodCategory =
  // 채소류
  | 'carrot' | 'onion' | 'pepper' | 'cabbage' | 'potato'
  | 'greenonion' | 'garlic' | 'broccoli' | 'mushroom' | 'spinach'
  | 'cucumber' | 'zucchini' | 'radish'
  // 과일류
  | 'apple' | 'banana' | 'tomato' | 'grape' | 'strawberry' | 'orange'
  // 육류/해산물
  | 'pork' | 'chicken' | 'fish' | 'shrimp' | 'egg'
  // 유제품
  | 'milk' | 'cheese' | 'butter'
  // 양념/소스류
  | 'soysauce' | 'doenjang' | 'gochujang' | 'sesameol'
  // 기타
  | 'rice' | 'noodle' | 'tofu' | 'bread';

@Entity({ name: 'food_shares' })
export class FoodShare {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 30 })
  category!: FoodCategory;

  @Column({ length: 100 })
  itemName!: string;

  @Column({ length: 60 })
  quantity!: string;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  latitude!: number;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  longitude!: number;

  @Column({ length: 120 })
  contact!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description!: string | null;

  @Column({ type: 'date', nullable: true })
  expirationDate!: string | null;

  @Column({ type: 'varchar', length: 10, default: 'active' })
  status!: 'active' | 'done';

  @CreateDateColumn()
  createdAt!: Date;
}