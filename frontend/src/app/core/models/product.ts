export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  stock: number;
  imagePath?: string;
  categoryId: number;
  categoryName: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductListItem {
  id: number;
  name: string;
  price: number;
  stock: number;
  imagePath?: string;
  categoryName: string;
}

export interface CreateProductDto {
  name: string;
  description?: string;
  price: number;
  stock: number;
  categoryId: number;
}

export interface UpdateProductDto {
  name: string;
  description?: string;
  price: number;
  stock: number;
  categoryId: number;
}
