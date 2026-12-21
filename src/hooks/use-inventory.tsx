"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { addCategory as addCategoryData, applyStock, deleteCategory as deleteCategoryData, renameCategory as renameCategoryData, upsertProduct, validateProduct } from "@/lib/inventory";
import { loadInventory, saveInventory } from "@/lib/storage";
import type { InventoryData, Product, ProductInput, StockInput } from "@/types";

interface InventoryContextValue extends InventoryData {
  ready: boolean;
  toast: string;
  toastIsError: boolean;
  dismissToast: () => void;
  addProduct: (input: ProductInput) => void;
  editProduct: (id: string, input: ProductInput) => void;
  removeProduct: (id: string) => void;
  changeStock: (input: StockInput) => void;
  addCategory: (name: string) => void;
  editCategory: (id: string, name: string) => void;
  removeCategory: (id: string) => void;
}

const InventoryContext = createContext<InventoryContextValue | null>(null);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<InventoryData>({ products: [], categories: [], transactions: [] });
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState("");
  const [toastIsError, setToastIsError] = useState(false);
  const dataRef = useRef(data);
  const toastTimer = useRef<number | undefined>(undefined);

  const notify = useCallback((message: string, isError = false) => {
    setToast(message);
    setToastIsError(isError);
    if (toastTimer.current !== undefined) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 3200);
  }, []);

  useEffect(() => {
    const stored = loadInventory();
    dataRef.current = stored;
    // Load browser-only data after hydration so server and initial client markup match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData(stored);
    setReady(true);
  }, []);

  const mutate = useCallback((update: (current: InventoryData) => InventoryData, successMessage: string) => {
    const next = update(dataRef.current);
    dataRef.current = next;
    setData(next);
    try {
      saveInventory(next);
      notify(successMessage);
    } catch {
      notify("Changes are visible, but browser storage could not save them. Export a report to keep a copy.", true);
    }
  }, [notify]);

  const addProduct = useCallback((input: ProductInput) => {
    const error = validateProduct(input, dataRef.current.products);
    if (error) throw new Error(error);
    mutate((current) => ({ ...current, products: upsertProduct(current.products, input) }), "Product added successfully.");
  }, [mutate]);

  const editProduct = useCallback((id: string, input: ProductInput) => {
    const error = validateProduct(input, dataRef.current.products, id);
    if (error) throw new Error(error);
    mutate((current) => ({ ...current, products: upsertProduct(current.products, input, id) }), "Product changes saved.");
  }, [mutate]);

  const removeProduct = useCallback((id: string) => {
    mutate((current) => ({
      ...current,
      products: current.products.filter((product) => product.id !== id),
      transactions: current.transactions.filter((transaction) => transaction.productId !== id),
    }), "Product deleted.");
  }, [mutate]);

  const changeStock = useCallback((input: StockInput) => {
    mutate((current) => applyStock(current, input), `${input.type} transaction recorded.`);
  }, [mutate]);

  const addCategory = useCallback((name: string) => {
    mutate((current) => ({ ...current, categories: addCategoryData(current.categories, name) }), "Category added.");
  }, [mutate]);

  const editCategory = useCallback((id: string, name: string) => {
    mutate((current) => ({ ...current, categories: renameCategoryData(current.categories, id, name) }), "Category updated.");
  }, [mutate]);

  const removeCategory = useCallback((id: string) => {
    mutate((current) => deleteCategoryData(current, id), "Category deleted.");
  }, [mutate]);

  const dismissToast = useCallback(() => setToast(""), []);
  const value = useMemo(() => ({
    ...data, ready, toast, toastIsError, dismissToast, addProduct, editProduct, removeProduct,
    changeStock, addCategory, editCategory, removeCategory,
  }), [data, ready, toast, toastIsError, dismissToast, addProduct, editProduct, removeProduct, changeStock, addCategory, editCategory, removeCategory]);

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) throw new Error("useInventory must be used within InventoryProvider.");
  return context;
}

export function useProductById(id: string): Product | undefined {
  return useInventory().products.find((product) => product.id === id);
}
