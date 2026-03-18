
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { logTransaction, Product } from "@/lib/inventory-service";
import { ArrowUpRight, ArrowDownLeft, Loader2, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Props {
  products: Product[];
}

export function LogTransactionForm({ products }: Props) {
  const [productId, setProductId] = useState("");
  const [type, setType] = useState<"IN" | "OUT">("IN");
  const [qty, setQty] = useState("1");
  const [party, setParty] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) {
      toast({ variant: "destructive", title: "Select Product", description: "Please choose a product first." });
      return;
    }
    setLoading(true);
    try {
      await logTransaction(productId, type, Number(qty), party);
      toast({ 
        title: "Transaction Successful", 
        description: `Successfully logged ${type} of ${qty} units.` 
      });
      setQty("1");
      setParty("");
    } catch (error: any) {
      toast({ variant: "destructive", title: "Transaction Failed", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-md border-none bg-white/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-secondary" /> Log Stock Action
        </CardTitle>
        <CardDescription>Record inventory movement</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Select Product</Label>
            <Select value={productId} onValueChange={setProductId}>
              <SelectTrigger className="h-12">
                <SelectValue placeholder="Search product..." />
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} ({p.brand}) - Stock: {p.stock}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Action Type</Label>
              <div className="flex bg-muted rounded-md p-1">
                <Button
                  type="button"
                  variant={type === "IN" ? "default" : "ghost"}
                  className="flex-1 h-10"
                  onClick={() => setType("IN")}
                >
                  <ArrowUpRight className="w-4 h-4 mr-1 text-secondary" /> IN
                </Button>
                <Button
                  type="button"
                  variant={type === "OUT" ? "default" : "ghost"}
                  className="flex-1 h-10"
                  onClick={() => setType("OUT")}
                >
                  <ArrowDownLeft className="w-4 h-4 mr-1 text-destructive" /> OUT
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="qty">Quantity</Label>
              <Input id="qty" type="number" required value={qty} min="1" onChange={(e) => setQty(e.target.value)} className="h-10" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="party">{type === "IN" ? "Supplier Name" : "Customer Name"}</Label>
            <Input id="party" required value={party} onChange={(e) => setParty(e.target.value)} placeholder="Enter details..." className="h-12" />
          </div>

          <Button 
            type="submit" 
            className={`w-full h-12 text-lg font-bold ${type === "IN" ? "bg-secondary text-secondary-foreground hover:bg-secondary/90" : "bg-primary text-primary-foreground hover:bg-primary/90"}`} 
            disabled={loading}
          >
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Confirm Movement"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
