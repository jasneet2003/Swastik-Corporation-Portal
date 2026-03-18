"use client";

import { useEffect, useState, useMemo } from "react";
import { subscribeToProducts, subscribeToTransactions, Product, Transaction } from "@/lib/inventory-service";
import { AddProductForm } from "@/components/inventory/AddProductForm";
import { LogTransactionForm } from "@/components/inventory/LogTransactionForm";
import { InventoryTable } from "@/components/inventory/InventoryTable";
import { TransactionHistory } from "@/components/inventory/TransactionHistory";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LayoutDashboard, History, PlusCircle, Search } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";
import { Input } from "@/components/ui/input";
import { useFirebase, useUser } from "@/firebase";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import Image from "next/image";

export default function Dashboard() {
  const { firestore, auth } = useFirebase();
  const { user, isUserLoading } = useUser();
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Initial sign-in for anonymous user session
  useEffect(() => {
    if (!isUserLoading && !user && auth) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  // Real-time subscriptions
  useEffect(() => {
    if (!user || !firestore) return;

    const unsubProducts = subscribeToProducts(firestore, user.uid, setProducts);
    const unsubTransactions = subscribeToTransactions(firestore, user.uid, setTransactions);

    return () => {
      unsubProducts();
      unsubTransactions();
    };
  }, [user, firestore]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  // Extract unique parties across all transactions for suggestions
  const uniqueParties = useMemo(() => {
    const parties = {
      IN: new Set<string>(),
      OUT: new Set<string>()
    };
    transactions.forEach(t => {
      if (t.type === 'IN') parties.IN.add(t.party);
      if (t.type === 'OUT') parties.OUT.add(t.party);
    });
    return {
      IN: Array.from(parties.IN),
      OUT: Array.from(parties.OUT)
    };
  }, [transactions]);

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-primary/20 rounded-full" />
          <p className="text-sm font-medium text-muted-foreground tracking-widest uppercase">Initializing HydroLogix...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-12 font-body">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative w-8 h-8 rounded-lg overflow-hidden border">
              <Image 
                src="https://picsum.photos/seed/hlogo/200/200" 
                alt="Logo" 
                fill 
                className="object-cover"
              />
            </div>
            <h1 className="text-xl font-black tracking-tight text-primary hidden sm:block">HydroLogix</h1>
          </div>
          
          <div className="flex-1 max-w-xl relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search inventory by name or brand..." 
              className="pl-10 bg-muted/50 border-none focus-visible:ring-1 focus-visible:ring-primary h-10 rounded-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="text-xs font-medium text-muted-foreground hidden lg:block shrink-0">
            Ledger Session: {user?.uid.substring(0, 8)}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 md:py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto h-12 p-1 bg-white/80 backdrop-blur-sm shadow-sm rounded-xl">
            <TabsTrigger value="overview" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">
              <LayoutDashboard className="w-4 h-4" /> <span className="hidden sm:inline">Inventory</span>
            </TabsTrigger>
            <TabsTrigger value="logs" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">
              <History className="w-4 h-4" /> <span className="hidden sm:inline">History</span>
            </TabsTrigger>
            <TabsTrigger value="manage" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">
              <PlusCircle className="w-4 h-4" /> <span className="hidden sm:inline">New Product</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="max-w-5xl mx-auto">
              <InventoryTable 
                products={filteredProducts} 
                onSelectProduct={setSelectedProduct} 
              />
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

      {/* Action Dialog */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Stock Movement & History</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <LogTransactionForm 
              product={selectedProduct} 
              transactions={transactions.filter(t => t.productId === selectedProduct.id)}
              allParties={uniqueParties}
              onComplete={() => setSelectedProduct(null)} 
            />
          )}
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
}
