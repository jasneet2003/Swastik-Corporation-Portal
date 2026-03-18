
"use client";

import { useState, useMemo } from "react";
import { Transaction, Product } from "@/lib/inventory-service";
import { format } from "date-fns";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { History, ArrowUpRight, ArrowDownLeft, Search, User, Calendar, Package, FilterX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Props {
  transactions: Transaction[];
  products: Product[];
}

export function TransactionHistory({ transactions, products }: Props) {
  const [partySearch, setPartySearch] = useState("");

  const getProductName = (id: string) => {
    return products.find(p => p.id === id)?.name || "Unknown Product";
  };

  const filteredTransactions = useMemo(() => {
    // 1. Filter out transactions for products that no longer exist (orphaned records)
    const productIds = new Set(products.map(p => p.id));
    const validTransactions = transactions.filter(t => productIds.has(t.productId));

    // 2. Apply party search if present
    if (!partySearch.trim()) return validTransactions;
    return validTransactions.filter(t => 
      t.party.toLowerCase().includes(partySearch.toLowerCase())
    );
  }, [transactions, products, partySearch]);

  const uniquePartiesCount = useMemo(() => {
    const parties = new Set<string>();
    filteredTransactions.forEach(t => parties.add(t.party));
    return parties.size;
  }, [filteredTransactions]);

  return (
    <Card className="shadow-lg border-none bg-white overflow-hidden">
      <CardHeader className="border-b bg-muted/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-xl font-black">
              <History className="w-6 h-6 text-primary" /> GLOBAL LEDGER
            </CardTitle>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              Managing {uniquePartiesCount} active partners
            </p>
          </div>
          
          <div className="relative w-full sm:w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Find Customer or Supplier..." 
              className="pl-10 h-10 rounded-full border-2 focus-visible:ring-primary/20"
              value={partySearch}
              onChange={(e) => setPartySearch(e.target.value)}
            />
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        {partySearch && (
          <div className="p-4 bg-primary/5 border-b flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white rounded-xl border-2 border-primary/20">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div>
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Ledger View For</div>
                <div className="text-lg font-black text-foreground">"{partySearch}"</div>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setPartySearch("")}
              className="text-muted-foreground hover:text-primary"
            >
              <FilterX className="w-4 h-4 mr-2" /> Clear Filter
            </Button>
          </div>
        )}

        <div className="divide-y divide-border max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-muted-foreground/20">
          {filteredTransactions.length === 0 ? (
            <div className="p-16 text-center text-muted-foreground">
              <History className="w-12 h-12 mx-auto mb-4 opacity-10" />
              <p className="font-bold">No transactions found.</p>
            </div>
          ) : (
            filteredTransactions.map((t) => (
              <div key={t.id} className="p-5 flex items-center justify-between hover:bg-muted/30 transition-all group border-l-4 border-l-transparent hover:border-l-primary">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-2xl shadow-sm transition-transform group-hover:scale-110 ${t.type === 'IN' ? 'bg-secondary/10 border border-secondary/20' : 'bg-destructive/10 border border-destructive/20'}`}>
                    {t.type === 'IN' ? (
                      <ArrowUpRight className="w-6 h-6 text-secondary" />
                    ) : (
                      <ArrowDownLeft className="w-6 h-6 text-destructive" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="font-black text-base text-foreground tracking-tight">{getProductName(t.productId)}</div>
                      <Badge variant={t.type === 'IN' ? 'secondary' : 'default'} className="text-[10px] h-5 py-0 font-black tracking-tighter">
                        {t.type}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-[11px] font-bold text-muted-foreground uppercase">
                      <span className="flex items-center gap-1 text-foreground"><User className="w-3 h-3 text-primary" /> {t.party}</span>
                      <span className="flex items-center gap-1 opacity-70"><Calendar className="w-3 h-3" /> {t.timestamp ? format(t.timestamp.toDate(), "MMM d, HH:mm") : "Pending"}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-2xl font-black leading-none flex items-center justify-end gap-1 ${t.type === 'IN' ? 'text-secondary' : 'text-destructive'}`}>
                    <Package className="w-4 h-4 opacity-50" />
                    {t.type === 'IN' ? '+' : '-'}{t.quantity}
                  </div>
                  <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1">Units</div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
