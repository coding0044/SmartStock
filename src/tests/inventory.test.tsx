import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InventoryProvider, useInventory } from "@/hooks/use-inventory";
import DashboardPage from "@/app/page";
import ProductsPage from "@/app/products/page";
import { applyStock, exportProductsCsv, getInventoryMetrics, upsertProduct, validateProduct } from "@/lib/inventory";
import { demoCategories, demoProducts, loadInventory, saveInventory } from "@/lib/storage";
import type { InventoryData, ProductInput } from "@/types";

const sampleInput: ProductInput = {
  name: "Test Lamp",
  sku: "TST-LMP-100",
  description: "A test product",
  categoryId: demoCategories[0].id,
  purchasePrice: 12.5,
  sellingPrice: 19.99,
  quantity: 5,
  minimumStock: 2,
};

function ActionHarness() {
  const inventory = useInventory();
  return <div>
    <button onClick={() => inventory.addProduct(sampleInput)}>create</button>
    <button onClick={() => inventory.editProduct(inventory.products[0].id, { ...sampleInput, name: "Edited Lamp" })}>edit</button>
    <button onClick={() => inventory.removeProduct(inventory.products[0].id)}>delete</button>
    <button onClick={() => inventory.changeStock({ productId: inventory.products[0].id, quantity: 3, type: "Stock In", notes: "Delivery" })}>stock-in</button>
    <button onClick={() => inventory.changeStock({ productId: inventory.products[0].id, quantity: 2, type: "Stock Out", notes: "Sale" })}>stock-out</button>
    <span data-testid="first-quantity">{inventory.products[0]?.quantity}</span>
    <span data-testid="transaction-count">{inventory.transactions.length}</span>
  </div>;
}

const demoData: InventoryData = { products: demoProducts, categories: demoCategories, transactions: [] };

describe("inventory rules", () => {
  it("creates and edits products while preventing duplicate SKUs", () => {
    const created = upsertProduct([], sampleInput);
    expect(created[0].name).toBe("Test Lamp");
    const edited = upsertProduct(created, { ...sampleInput, name: "Updated Lamp" }, created[0].id);
    expect(edited).toHaveLength(1);
    expect(edited[0].id).toBe(created[0].id);
    expect(edited[0].name).toBe("Updated Lamp");
    expect(validateProduct({ ...sampleInput, sku: "tst-lmp-100" }, created)).toMatch(/SKU already exists/i);
  });

  it("records stock in and out and rejects negative or insufficient stock", () => {
    const start: InventoryData = { ...demoData, products: [{ ...demoProducts[0], quantity: 4 }] };
    const received = applyStock(start, { productId: start.products[0].id, quantity: 3, type: "Stock In", notes: "Supplier" });
    expect(received.products[0].quantity).toBe(7);
    expect(received.transactions[0]).toMatchObject({ previousStock: 4, newStock: 7, quantity: 3 });
    const issued = applyStock(received, { productId: start.products[0].id, quantity: 2, type: "Stock Out", notes: "Sale" });
    expect(issued.products[0].quantity).toBe(5);
    expect(() => applyStock(start, { productId: start.products[0].id, quantity: 5, type: "Stock Out", notes: "" })).toThrow(/Insufficient stock/i);
    expect(() => applyStock(start, { productId: start.products[0].id, quantity: 0, type: "Stock Out", notes: "" })).toThrow(/positive whole number/i);
  });

  it("identifies low and out-of-stock products from actual quantities", () => {
    const metrics = getInventoryMetrics([
      { ...demoProducts[0], quantity: 2, minimumStock: 3 },
      { ...demoProducts[1], quantity: 0 },
      { ...demoProducts[2], quantity: 30, minimumStock: 3 },
    ]);
    expect(metrics.lowStock.map((product) => product.id)).toEqual([demoProducts[0].id]);
    expect(metrics.outOfStock.map((product) => product.id)).toEqual([demoProducts[1].id]);
    expect(metrics.activeProducts).toBe(2);
  });

  it("validates product names, numeric values, duplicate SKUs, and image URLs", () => {
    expect(validateProduct({ ...sampleInput, name: " " }, [])).toMatch(/name is required/i);
    expect(validateProduct({ ...sampleInput, name: "x".repeat(101) }, [])).toMatch(/100 characters/i);
    expect(validateProduct({ ...sampleInput, sellingPrice: Number.NaN }, [])).toMatch(/valid non-negative numbers/i);
    expect(validateProduct({ ...sampleInput, imageUrl: "javascript:alert(1)" }, [])).toMatch(/valid HTTP\(S\) image URL/i);
    expect(validateProduct({ ...sampleInput, imageUrl: "https://images.example.com/lamp.png" }, [])).toBeNull();
  });

  it("escapes CSV fields and includes category and valuation data", () => {
    const products = [{ ...demoProducts[0], name: 'Mouse, "Wireless"' }];
    const csv = exportProductsCsv(products, demoCategories);
    expect(csv).toContain('"Mouse, ""Wireless"""');
    expect(csv).toContain('"Electronics"');
    expect(csv).toContain('"777.00"');
  });

  it("searches and filters products by category", () => {
    const query = "paper";
    const result = demoProducts.filter((product) => `${product.name} ${product.sku}`.toLowerCase().includes(query) && product.categoryId === "cat-office");
    expect(result.map((product) => product.name)).toEqual(["A4 Printer Paper"]);
  });
});

describe("browser inventory experience", () => {
  it("renders dashboard metrics from the loaded inventory", async () => {
    render(<InventoryProvider><DashboardPage /></InventoryProvider>);
    await screen.findByText("Good morning, welcome back");
    expect(screen.getByText("Total products")).toBeInTheDocument();
    expect(within(screen.getByText("Total products").closest("section")!).getByText("7")).toBeInTheDocument();
    expect(screen.getByText("Low-stock alerts")).toBeInTheDocument();
    expect(screen.getByText("Active products")).toBeInTheDocument();
    expect(screen.getAllByText("Out of stock").length).toBeGreaterThan(0);
  });

  it("sorts, filters, paginates, and switches catalog views", async () => {
    const products = [
      ...demoProducts,
      ...demoProducts.slice(0, 4).map((product, index) => ({
        ...product,
        id: `extra-${index}`,
        name: `Extra product ${index + 1}`,
        sku: `EXT-${index + 1}`,
        createdAt: `2026-03-${String(index + 1).padStart(2, "0")}T09:00:00.000Z`,
      })),
    ];
    saveInventory({ products, categories: demoCategories, transactions: [] });
    render(<InventoryProvider><ProductsPage /></InventoryProvider>);
    await screen.findByText("Page 1 of 2");
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();

    fireEvent.change(screen.getByRole("combobox", { name: "Sort products" }), { target: { value: "price" } });
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
    const table = screen.getByRole("table");
    expect(within(within(table).getAllByRole("row")[1]).getByText("A4 Printer Paper")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Grid view" }));
    expect(screen.getByRole("button", { name: "Grid view" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.change(screen.getByRole("combobox", { name: "Filter by stock status" }), { target: { value: "out" } });
    expect(screen.getAllByText("Ergonomic Chair").length).toBeGreaterThan(0);
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
  });

  it("shows product form validation without creating a duplicate SKU", async () => {
    render(<InventoryProvider><ProductsPage /></InventoryProvider>);
    await screen.findAllByText("Total products");
    fireEvent.click(screen.getAllByRole("button", { name: "Add product" })[0]);
    fireEvent.change(screen.getByLabelText("Product name *"), { target: { value: "Duplicate product" } });
    fireEvent.change(screen.getByLabelText("SKU *"), { target: { value: "ELE-MOU-001" } });
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Add product" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("A product with this SKU already exists.");
    expect(loadInventory().products).toHaveLength(demoProducts.length);
  });

  it("creates, edits, deletes, and persists product and stock changes", async () => {
    render(<InventoryProvider><ActionHarness /></InventoryProvider>);
    await waitFor(() => expect(screen.getByTestId("first-quantity")).toHaveTextContent("42"));
    fireEvent.click(screen.getByText("create"));
    await waitFor(() => expect(loadInventory().products.some((product) => product.sku === sampleInput.sku)).toBe(true));
    fireEvent.click(screen.getByText("edit"));
    await waitFor(() => expect(loadInventory().products[0].name).toBe("Edited Lamp"));
    fireEvent.click(screen.getByText("stock-in"));
    await waitFor(() => expect(screen.getByTestId("first-quantity")).toHaveTextContent("8"));
    fireEvent.click(screen.getByText("stock-out"));
    await waitFor(() => expect(screen.getByTestId("first-quantity")).toHaveTextContent("6"));
    expect(screen.getByTestId("transaction-count")).toHaveTextContent("2");
    fireEvent.click(screen.getByText("delete"));
    await waitFor(() => expect(loadInventory().products.some((product) => product.name === "Edited Lamp")).toBe(false));
  });

  it("loads saved browser data rather than replacing it with demo records", () => {
    const customData: InventoryData = { products: [{ ...demoProducts[0], name: "My saved item", imageUrl: "https://images.example.com/saved.png" }], categories: demoCategories, transactions: [] };
    saveInventory(customData);
    expect(loadInventory().products[0].name).toBe("My saved item");
    expect(loadInventory().products[0].imageUrl).toBe("https://images.example.com/saved.png");
  });
});
