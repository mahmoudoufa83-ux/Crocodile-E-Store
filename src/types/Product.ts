export type Product = {
  id: string;

  name: string;

  category: string;

  brand: string;

  price: number;

  oldPrice: number;

  rating: number;

  stock: number;

  image: string;

  description?: string;

  /*
   * سطور المواصفات التفصيلية، كل سطر جملة
   * كاملة زي "سرعة الطباعة: 25 ثانية لورقة A1".
   */
  specs?: string[];

  featured?: boolean;

  createdAt?: string;
};