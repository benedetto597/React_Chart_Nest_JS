export interface Brand {
  id: number;
  name: string;
  isSeed: boolean;
  readOnly: boolean;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  isSeed: boolean;
  readOnly: boolean;
  createdAt: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  brandId: number;
  categoryId: number;
  brand: {
    id: number;
    name: string;
  };
  category: {
    id: number;
    name: string;
  };
  isSeed: boolean;
  readOnly: boolean;
  createdAt: string;
}

export interface CatalogStats {
  productsByBrand: Array<{ name: string; count: number }>;
  stockValueByCategory: Array<{ name: string; value: number }>;
  totals: {
    products: number;
    units: number;
    stockValue: number;
  };
}

export interface CreateProductInput {
  name: string;
  price: number;
  stock: number;
  brandId: number;
  categoryId: number;
}
