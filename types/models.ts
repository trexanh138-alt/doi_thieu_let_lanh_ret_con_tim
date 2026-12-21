export type PaintCategory = 'noi-that' | 'ngoai-that' | 'son-lot';
export type ColorGroup = 'trung-tinh' | 'xanh-diu' | 'tong-am';

export interface Product {
  _id: string;
  name: string;
  lineCode: string;
  category: PaintCategory;
  description: string;
  basePrice: number;
  volumes: number[];
  coveragePerLiter: number;
  recommendedCoats: number;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  imageUrl: string;
}

export interface PaintColor {
  _id: string;
  code: string;
  name: string;
  hex: string;
  group: ColorGroup;
}