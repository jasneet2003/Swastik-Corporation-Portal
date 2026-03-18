
"use client";

import { Product } from "@/lib/inventory-service";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, Package, CheckCircle2 } from "lucide-react";

interface Props {
  products: Product[];
}

export function InventoryTable({ products }: Props) {
  return (
    <Card className="shadow-lg border-none overflow-hidden">
      <CardHeader className="bg-white border-b">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Package className="w-6 h-6 text-primary" /> Live Inventory
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="font-bold">Product Details</TableHead>
                <TableHead className="font-bold text-center">Current Stock</TableHead>
                <TableHead className="font-bold text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="h-32 text-center text-muted-foreground">
                    No products found in inventory.
                  </TableCell>
                </TableRow>
              ) : (
                products.map((p) => {
                  const isLow = p.stock <= p.min;
                  return (
                    <TableRow key={p.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell>
                        <div className="font-bold text-base">{p.name}</div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider">{p.brand}</div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`text-xl font-bold ${isLow ? 'text-destructive' : 'text-primary'}`}>
                          {p.stock}
                        </span>
                        <div className="text-[10px] text-muted-foreground">MIN: {p.min}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        {isLow ? (
                          <Badge variant="destructive" className="animate-pulse flex gap-1 items-center ml-auto w-fit">
                            <AlertTriangle className="w-3 h-3" /> Low Stock
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-secondary border-secondary/30 flex gap-1 items-center ml-auto w-fit">
                            <CheckCircle2 className="w-3 h-3" /> Healthy
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
