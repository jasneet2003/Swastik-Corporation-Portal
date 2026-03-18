"use client";

import { useState, useMemo } from "react";
import { Transaction, Product } from "@/lib/inventory-service";
import { format } from "date-fns";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { History, ArrowUpRight, ArrowDownLeft, Filter, User, Calendar, Package } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface Props {
  transactions: Transaction[];
  products: Product[];
}

export function TransactionHistory({ transactions, products }: Props) {
  const [selectedParty, setSelectedParty] = useState<string>("all");

  const getProductName = (id: string) => {
    return products.find(p => p.id === id)?.name || "Unknown Product";
  };

  const uniqueParties = useMemo(() => {
    const parties = new Set<string>();
    transactions.forEach(t => parties.add(t.party));
    return Array.from(parties).sort();
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    if (selectedParty === "all") return transactions;
    return transactions.filter(t => t.party === selectedParty);
  }, [transactions, selectedParty]);

  return (
    <Card className="shadow-lg border-none bg-white overflow-hidden">
      <CardHeader className="border-b bg-muted/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2 text-xl font-black">
            <History className="w-6 h-6 text-primary" /> GLOBAL LEDGER
          </CardTitle>
          
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={selectedParty} onValueChange={setSelectedParty}>
              <SelectTrigger className="w-full sm:w-[240px] h-10 rounded-full bg-white border-2">
                <SelectValue placeholder="Filter by Party" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Customers & Suppliers</SelectItem>
                {uniqueParties.map(party => (
                  <SelectItem key={party} value={party}>{party}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        {selectedParty !== "all" && (
          <div className="p-4 bg-primary/5 border-b flex items-center gap-4">
            <div className="p-3 bg-white rounded-xl border-2 border-primary/20">
              <User className="w-6 h-6 text-primary" />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Detailed View For</div>
              <div className="text-lg font-black text-foreground">{selectedParty}</div>
            </div>
          </div>
        )}

        <div className="divide-y divide-border max-h-[600px] overflow-y-auto">
          {filteredTransactions.length === 0 ? (
            <div className="p-16 text-center text-muted-foreground">
              <History className="w-12 h-12 mx-auto mb-4 opacity-10" />
              <p className="font-bold">No transactions found.</p>
            </div>
          ) : (
            filteredTransactions.map((t) => (
              <div key={t.id} className="p-5 flex items-center justify-between hover:bg-muted/30 transition-all group">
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
                      <Badge variant="outline" className="text-[10px] h-5 py-0 font-black tracking-tighter">
                        {t.type}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[11px] font-bold text-muted-foreground uppercase">
                      <span className="flex items-center gap-1"><User className="w-3 h-3" /> {t.party}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {t.timestamp ? format(t.timestamp.toDate(), "MMM d, HH:mm") : "Pending"}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-2xl font-black leading-none flex items-center justify-end gap-1 ${t.type === 'IN' ? 'text-secondary' : 'text-destructive'}`}>
                    <Package className="w-4 h-4 opacity-50" />
                    {t.type === 'IN' ? '+' : '-'}{t.quantity}
                  </div>
                  <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1">Units Moved</div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
