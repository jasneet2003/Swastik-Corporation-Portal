
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { logTransaction, Product } from "@/lib/inventory-service";
import { ArrowUpRight, ArrowDownLeft, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useFirebase, useUser } from "@/firebase";

interface Props {
  product: Product;
  onComplete: () => void;
}

export function LogTransactionForm({ product, onComplete }: Props) {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const [type, setType] = useState<"IN" | "OUT">("IN");
  const [qty, setQty] = useState("1");
  const [party, setParty] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) return;

    setLoading(true);
    try {
      await logTransaction(firestore, user.uid, product.id, type, Number(qty), party);
      toast({ 
        title: "Transaction Successful", 
        description: `Successfully logged ${type} of ${qty} units for ${product.name}.` 
      });
      onComplete();
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Transaction Failed", 
        description: error.message || "Failed to process stock movement."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pt-2">
      <div className="p-3 bg-muted/50 rounded-lg border border-border">
        <div className="text-sm font-semibold">{product.name}</div>
        <div className="text-xs text-muted-foreground uppercase">{product.brand} • Current Stock: {product.stock}</div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant={type === "IN" ? "secondary" : "outline"}
            className={`h-12 border-2 ${type === "IN" ? "border-secondary" : "border-transparent"}`}
            onClick={() => setType("IN")}
          >
            <ArrowUpRight className="w-5 h-5 mr-2" /> IN
          </Button>
          <Button
            type="button"
            variant={type === "OUT" ? "destructive" : "outline"}
            className={`h-12 border-2 ${type === "OUT" ? "border-destructive" : "border-transparent"}`}
            onClick={() => setType("OUT")}
          >
            <ArrowDownLeft className="w-5 h-5 mr-2" /> OUT
          </Button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="qty">Quantity</Label>
          <Input 
            id="qty" 
            type="number" 
            required 
            value={qty} 
            min="1" 
            onChange={(e) => setQty(e.target.value)} 
            className="h-11 text-lg font-bold"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="party">{type === "IN" ? "Supplier Name" : "Customer Name"}</Label>
          <Input 
            id="party" 
            required 
            value={party} 
            onChange={(e) => setParty(e.target.value)} 
            placeholder={type === "IN" ? "e.g. Spica Global" : "e.g. John Miller"} 
            className="h-11" 
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button 
            type="button" 
            variant="ghost" 
            className="flex-1 h-12" 
            onClick={onComplete}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            className={`flex-[2] h-12 text-lg font-bold ${type === "IN" ? "bg-secondary text-secondary-foreground hover:bg-secondary/90" : "bg-primary text-primary-foreground hover:bg-primary/90"}`} 
            disabled={loading}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Confirm"}
          </Button>
        </div>
      </form>
    </div>
  );
}
