export type FoodCategory =
  // 채소류
  | 'carrot'
  | 'onion'
  | 'pepper'
  | 'cabbage'
  | 'potato'
  | 'greenonion'
  | 'garlic'
  | 'broccoli'
  | 'mushroom'
  | 'spinach'
  | 'cucumber'
  | 'zucchini'
  | 'radish'
  // 과일류
  | 'apple'
  | 'banana'
  | 'tomato'
  | 'grape'
  | 'strawberry'
  | 'orange'
  // 육류/해산물
  | 'pork'
  | 'chicken'
  | 'fish'
  | 'shrimp'
  | 'egg'
  // 유제품
  | 'milk'
  | 'cheese'
  | 'butter'
  // 양념/소스류
  | 'soysauce'
  | 'doenjang'
  | 'gochujang'
  | 'sesameol'
  // 기타
  | 'rice'
  | 'noodle'
  | 'tofu'
  | 'bread';

export interface FoodShare {
  id: number;
  category: FoodCategory;
  itemName: string;
  quantity: string;
  latitude: number;
  longitude: number;
  contact: string;
  description: string | null;
  createdAt: string;
  expirationDate?: string | null;
  status?: 'active' | 'done';
}