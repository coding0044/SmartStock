import type { Category, InventoryData, InventoryTransaction, Product, ProductInput, StockInput } from "@/types";

export function createId(prefix: string): string {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`}`;
}

export function validateProduct(input: ProductInput, products: Product[], excludeId?: string): string | null {
  if (!input.name.trim()) return "Product name is required.";
  if (input.name.trim().length > 100) return "Product name must be 100 characters or fewer.";
  if (!input.sku.trim()) return "SKU is required.";
  if (input.sku.trim().length > 40) return "SKU must be 40 characters or fewer.";
  if (products.some((product) => product.id !== excludeId && product.sku.trim().toLowerCase() === input.sku.trim().toLowerCase())) return "A product with this SKU already exists.";
  if (!input.categoryId) return "Choose a category.";
  if (![input.purchasePrice, input.sellingPrice].every((price) => Number.isFinite(price) && price >= 0)) return "Prices must be valid non-negative numbers.";
  if (!Number.isInteger(input.quantity) || input.quantity < 0) return "Quantity must be a non-negative whole number.";
  if (!Number.isInteger(input.minimumStock) || input.minimumStock < 0) return "Minimum stock must be a non-negative whole number.";
  if (input.imageUrl?.trim()) {
    const imageUrl = input.imageUrl.trim();
    const isUploadedImage = /^data:image\/(?:png|jpeg|webp|gif);base64,[a-z\d+/]+=*$/i.test(imageUrl);
    let isWebUrl = false;
    try {
      const parsed = new URL(imageUrl);
      isWebUrl = parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      isWebUrl = false;
    }
    if (!isUploadedImage && !isWebUrl) return "Enter a valid HTTP(S) image URL or upload a PNG, JPEG, WebP, or GIF image.";
  }
  return null;
}

export function upsertProduct(products: Product[], input: ProductInput, id?: string): Product[] {
  const existing = id ? products.find((product) => product.id === id) : undefined;
  const product: Product = {
    ...input,
    name: input.name.trim(),
    sku: input.sku.trim().toUpperCase(),
    imageUrl: input.imageUrl?.trim() ?? "",
    id: existing?.id ?? createId("prod"),
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };
  return existing ? products.map((item) => item.id === id ? product : item) : [product, ...products];
}

export function applyStock(data: InventoryData, input: StockInput): InventoryData {
  if (!Number.isInteger(input.quantity) || input.quantity <= 0) throw new Error("Quantity must be a positive whole number.");
  const product = data.products.find((item) => item.id === input.productId);
  if (!product) throw new Error("Product not found.");
  if (input.type === "Stock Out" && input.quantity > product.quantity) throw new Error("Insufficient stock. The requested quantity exceeds available stock.");
  const nextQuantity = input.type === "Stock In" ? product.quantity + input.quantity : product.quantity - input.quantity;
  const transaction: InventoryTransaction = {
    id: createId("txn"),
    productId: product.id,
    productName: product.name,
    type: input.type,
    quantity: input.quantity,
    previousStock: product.quantity,
    newStock: nextQuantity,
    createdAt: new Date().toISOString(),
    notes: input.notes.trim(),
  };
  return {
    ...data,
    products: data.products.map((item) => item.id === product.id ? { ...item, quantity: nextQuantity } : item),
    transactions: [transaction, ...data.transactions],
  };
}

export function addCategory(categories: Category[], name: string): Category[] {
  const normalized = name.trim();
  if (!normalized) throw new Error("Category name is required.");
  if (categories.some((category) => category.name.toLowerCase() === normalized.toLowerCase())) throw new Error("This category already exists.");
  const colors = ["#5b7cfa", "#16a889", "#e99b38", "#9b6de8", "#e36c86"];
  return [...categories, { id: createId("cat"), name: normalized, color: colors[categories.length % colors.length] }];
}

export function renameCategory(categories: Category[], id: string, name: string): Category[] {
  const normalized = name.trim();
  if (!normalized) throw new Error("Category name is required.");
  if (categories.some((category) => category.id !== id && category.name.toLowerCase() === normalized.toLowerCase())) throw new Error("This category already exists.");
  return categories.map((category) => category.id === id ? { ...category, name: normalized } : category);
}

export function deleteCategory(data: InventoryData, id: string): InventoryData {
  if (data.products.some((product) => product.categoryId === id)) throw new Error("This category is assigned to products. Reassign them before deleting it.");
  return { ...data, categories: data.categories.filter((category) => category.id !== id) };
}

export function getInventoryMetrics(products: Product[]) {
  const outOfStock = products.filter((product) => product.quantity === 0);
  return {
    productCount: products.length,
    activeProducts: products.length - outOfStock.length,
    totalUnits: products.reduce((sum, product) => sum + product.quantity, 0),
    inventoryValue: products.reduce((sum, product) => sum + product.purchasePrice * product.quantity, 0),
    lowStock: products.filter((product) => product.quantity > 0 && product.quantity <= product.minimumStock),
    outOfStock,
  };
}

export function exportProductsCsv(products: Product[], categories: Category[]): string {
  const escape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  const categoryName = (id: string) => categories.find((category) => category.id === id)?.name ?? "Uncategorized";
  const rows = [
    ["Product", "SKU", "Category", "Purchase price", "Selling price", "Quantity", "Minimum stock", "Inventory value"],
    ...products.map((product) => [product.name, product.sku, categoryName(product.categoryId), product.purchasePrice.toFixed(2), product.sellingPrice.toFixed(2), product.quantity, product.minimumStock, (product.purchasePrice * product.quantity).toFixed(2)]),
  ];
  return rows.map((row) => row.map(escape).join(",")).join("\r\n");
}
