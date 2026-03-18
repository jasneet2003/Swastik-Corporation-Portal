
"use client";

import { useEffect, useState } from "react";
import { subscribeToProducts, subscribeToTransactions, Product, Transaction } from "@/lib/inventory-service";
import { AddProductForm } from "@/components/inventory/AddProductForm";
import { LogTransactionForm } from "@/components/inventory/LogTransactionForm";
import { InventoryTable } from "@/components/inventory/InventoryTable";
import { TransactionHistory } from "@/components/inventory/TransactionHistory";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LayoutDashboard, History, PlusCircle, LogOut } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";
import Image from "next/image";

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const unsubProducts = subscribeToProducts(setProducts);
    const unsubTransactions = subscribeToTransactions(setTransactions);

    return () => {
      unsubProducts();
      unsubTransactions();
    };
  }, []);

  return (
    <div className="min-h-screen bg-background pb-12 font-body">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative w-8 h-8 rounded-lg overflow-hidden border">
              <Image 
                src="https://picsum.photos/seed/hlogo/200/200" 
                alt="Logo" 
                fill 
                className="object-cover"
              />
            </div>
            <h1 className="text-xl font-black tracking-tight text-primary">HydroLogix</h1>
          </div>
          <div className="text-xs font-medium text-muted-foreground hidden sm:block">
            Inventory Ledger v2.0
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 md:py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto h-12 p-1 bg-white/80 backdrop-blur-sm shadow-sm rounded-xl">
            <TabsTrigger value="overview" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">
              <LayoutDashboard className="w-4 h-4" /> <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="logs" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">
              <History className="w-4 h-4" /> <span className="hidden sm:inline">History</span>
            </TabsTrigger>
            <TabsTrigger value="manage" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">
              <PlusCircle className="w-4 h-4" /> <span className="hidden sm:inline">Add New</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <InventoryTable products={products} />
              </div>
              <div className="space-y-6">
                <LogTransactionForm products={products} />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="logs">
            <div className="max-w-4xl mx-auto">
              <TransactionHistory transactions={transactions} products={products} />
            </div>
          </TabsContent>

          <TabsContent value="manage">
            <div className="max-w-2xl mx-auto">
              <AddProductForm />
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <Toaster />
    </div>
  );
}
