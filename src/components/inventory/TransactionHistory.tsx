
"use client";

import { Transaction, Product } from "@/lib/inventory-service";
import { format } from "date-fns";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { History, ArrowUpRight, ArrowDownLeft } from "lucide-react";

interface Props {
  transactions: Transaction[];
  products: Product[];
}

export function TransactionHistory({ transactions, products }: Props) {
  const getProductName = (id: string) => {
    return products.find(p => p.id === id)?.name || "Unknown Product";
  };

  return (
    <Card className="shadow-lg border-none bg-white">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2 text-xl">
          <History className="w-6 h-6 text-muted-foreground" /> Transaction Logs
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border max-h-[600px] overflow-y-auto">
          {transactions.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No recent transactions.</div>
          ) : (
            transactions.map((t) => (
              <div key={t.id} className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${t.type === 'IN' ? 'bg-secondary/10' : 'bg-destructive/10'}`}>
                    {t.type === 'IN' ? (
                      <ArrowUpRight className={`w-5 h-5 ${t.type === 'IN' ? 'text-secondary' : 'text-destructive'}`} />
                    ) : (
                      <ArrowDownLeft className={`w-5 h-5 ${t.type === 'IN' ? 'text-secondary' : 'text-destructive'}`} />
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{getProductName(t.product_id)}</div>
                    <div className="text-xs text-muted-foreground font-medium">{t.party}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-bold ${t.type === 'IN' ? 'text-secondary' : 'text-destructive'}`}>
                    {t.type === 'IN' ? '+' : '-'}{t.qty}
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {t.timestamp ? format(t.timestamp.toDate(), "MMM d, HH:mm") : "Pending..."}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
