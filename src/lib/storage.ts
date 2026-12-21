import type { Category, InventoryData, InventoryTransaction, Product } from "@/types";

export const STORAGE_KEYS = {
  products: "smartstock.products.v1",
  categories: "smartstock.categories.v1",
  transactions: "smartstock.transactions.v1",
} as const;

export const demoCategories: Category[] = [
  { id: "cat-electronics", name: "Electronics", color: "#5b7cfa" },
  { id: "cat-office", name: "Office Supplies", color: "#16a889" },
  { id: "cat-furniture", name: "Furniture", color: "#e99b38" },
  { id: "cat-accessories", name: "Accessories", color: "#9b6de8" },
];

export const demoProducts: Product[] = [
  { id: "p-001", name: "Wireless Mouse", sku: "ELE-MOU-001", description: "Ergonomic wireless mouse with adjustable DPI.", categoryId: "cat-electronics", purchasePrice: 18.5, sellingPrice: 29.99, quantity: 42, minimumStock: 10, createdAt: "2025-01-12T09:00:00.000Z" },
  { id: "p-002", name: "Mechanical Keyboard", sku: "ELE-KEY-002", description: "Compact mechanical keyboard with tactile switches.", categoryId: "cat-electronics", purchasePrice: 54, sellingPrice: 84.99, quantity: 8, minimumStock: 12, createdAt: "2025-01-15T10:00:00.000Z" },
  { id: "p-003", name: "A4 Printer Paper", sku: "OFF-PAP-003", description: "Premium 80gsm multipurpose printer paper.", categoryId: "cat-office", purchasePrice: 4.2, sellingPrice: 7.5, quantity: 125, minimumStock: 25, createdAt: "2025-01-18T11:00:00.000Z" },
  { id: "p-004", name: "Desk Organizer", sku: "OFF-ORG-004", description: "Bamboo organizer with five compartments.", categoryId: "cat-office", purchasePrice: 12, sellingPrice: 21.5, quantity: 18, minimumStock: 8, createdAt: "2025-02-02T08:30:00.000Z" },
  { id: "p-005", name: "Ergonomic Chair", sku: "FUR-CHA-005", description: "Adjustable mesh office chair with lumbar support.", categoryId: "cat-furniture", purchasePrice: 135, sellingPrice: 219, quantity: 0, minimumStock: 4, createdAt: "2025-02-08T12:00:00.000Z" },
  { id: "p-006", name: "USB-C Hub", sku: "ACC-HUB-006", description: "Seven-in-one USB-C hub with HDMI and card reader.", categoryId: "cat-accessories", purchasePrice: 22, sellingPrice: 39.99, quantity: 6, minimumStock: 8, createdAt: "2025-02-14T14:00:00.000Z" },
  { id: "p-007", name: "Monitor Stand", sku: "FUR-STD-007", description: "Minimal oak monitor riser with cable management.", categoryId: "cat-furniture", purchasePrice: 28, sellingPrice: 49, quantity: 23, minimumStock: 6, createdAt: "2025-02-20T13:00:00.000Z" },
];

function readArray<T>(key: string, fallback: T[], isItem: (value: unknown) => value is T): T[] {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.every(isItem) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

const isProduct = (value: unknown): value is Product => {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return ["id", "name", "sku", "categoryId", "createdAt"].every((key) => typeof item[key] === "string")
    && (item.description === undefined || typeof item.description === "string")
    && (item.imageUrl === undefined || typeof item.imageUrl === "string")
    && ["purchasePrice", "sellingPrice", "quantity", "minimumStock"].every((key) => typeof item[key] === "number");
};
const isCategory = (value: unknown): value is Category => {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return ["id", "name", "color"].every((key) => typeof item[key] === "string");
};
const isTransaction = (value: unknown): value is InventoryTransaction => {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return ["id", "productId", "productName", "createdAt", "notes"].every((key) => typeof item[key] === "string")
    && (item.type === "Stock In" || item.type === "Stock Out")
    && ["quantity", "previousStock", "newStock"].every((key) => typeof item[key] === "number");
};

export function loadInventory(): InventoryData {
  return {
    products: readArray(STORAGE_KEYS.products, demoProducts, isProduct),
    categories: readArray(STORAGE_KEYS.categories, demoCategories, isCategory),
    transactions: readArray(STORAGE_KEYS.transactions, [], isTransaction),
  };
}

export function saveInventory(data: InventoryData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(data.products));
  window.localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(data.categories));
  window.localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(data.transactions));
}

export function clearInventoryStorage(): void {
  if (typeof window === "undefined") return;
  Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
}
