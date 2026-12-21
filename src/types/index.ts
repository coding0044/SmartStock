export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  imageUrl?: string;
  categoryId: string;
  purchasePrice: number;
  sellingPrice: number;
  quantity: number;
  minimumStock: number;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export type TransactionType = "Stock In" | "Stock Out";

export interface InventoryTransaction {
  id: string;
  productId: string;
  productName: string;
  type: TransactionType;
  quantity: number;
  previousStock: number;
  newStock: number;
  createdAt: string;
  notes: string;
}

export interface InventoryData {
  products: Product[];
  categories: Category[];
  transactions: InventoryTransaction[];
}

export type ProductInput = Omit<Product, "id" | "createdAt">;

export interface StockInput {
  productId: string;
  quantity: number;
  type: TransactionType;
  notes: string;
}
