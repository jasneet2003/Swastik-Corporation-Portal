
"use client";

import { Product } from "@/lib/inventory-service";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, Package, CheckCircle2, ArrowRight } from "lucide-react";

interface Props {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export function InventoryTable({ products, onSelectProduct }: Props) {
  return (
    <Card className="shadow-lg border-none overflow-hidden">
      <CardHeader className="bg-white border-b">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Package className="w-6 h-6 text-primary" /> Current Stock
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="font-bold">Product Details</TableHead>
                <TableHead className="font-bold text-center">In Stock</TableHead>
                <TableHead className="font-bold text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="h-32 text-center text-muted-foreground">
                    No matching products found.
                  </TableCell>
                </TableRow>
              ) : (
                products.map((p) => {
                  const isLow = p.stock <= p.min;
                  return (
                    <TableRow 
                      key={p.id} 
                      className="hover:bg-muted/30 transition-colors cursor-pointer group"
                      onClick={() => onSelectProduct(p)}
                    >
                      <TableCell>
                        <div className="font-bold text-base group-hover:text-primary transition-colors">{p.name}</div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider">{p.brand}</div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`text-xl font-bold ${isLow ? 'text-destructive' : 'text-primary'}`}>
                          {p.stock}
                        </span>
                        <div className="text-[10px] text-muted-foreground">MIN: {p.min}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-col items-end gap-2">
                          {isLow ? (
                            <Badge variant="destructive" className="flex gap-1 items-center px-2 py-0.5">
                              <AlertTriangle className="w-3 h-3" /> Low
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-secondary border-secondary/30 flex gap-1 items-center px-2 py-0.5">
                              <CheckCircle2 className="w-3 h-3" /> OK
                            </Badge>
                          )}
                          <div className="text-[10px] text-primary flex items-center gap-1 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                            LOG ACTION <ArrowRight className="w-3 h-3" />
                          </div>
                        </div>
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
