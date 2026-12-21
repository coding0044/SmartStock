import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { InventoryProvider } from "@/hooks/use-inventory";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartStock — Inventory, in focus",
  description: "A simple, local-first inventory management workspace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <InventoryProvider>
          <AppShell>{children}</AppShell>
        </InventoryProvider>
      </body>
    </html>
  );
}
