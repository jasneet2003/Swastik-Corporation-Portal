
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { logTransaction, Product, Transaction } from "@/lib/inventory-service";
import { ArrowUpRight, ArrowDownLeft, Loader2, History as HistoryIcon, Trash2, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useFirebase, useUser, deleteDocumentNonBlocking } from "@/firebase";
import { format } from "date-fns";
import { Separator } from "@/components/ui/separator";
import { doc } from "firebase/firestore";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Props {
  product: Product;
  transactions: Transaction[];
  onComplete: () => void;
}

export function LogTransactionForm({ product, transactions, onComplete }: Props) {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const [type, setType] = useState<"IN" | "OUT">("IN");
  const [qty, setQty] = useState("1");
  const [party, setParty] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteConfirmValue, setDeleteConfirmValue] = useState("");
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
      setQty("1");
      setParty("");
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

  const handleDeleteProduct = () => {
    if (!user || !firestore || deleteConfirmValue !== "123") return;

    const productRef = doc(firestore, "users", user.uid, "products", product.id);
    deleteDocumentNonBlocking(productRef);
    
    toast({
      title: "Product Deleted",
      description: `${product.name} has been removed from inventory.`
    });
    
    setIsDeleteDialogOpen(false);
    onComplete();
  };

  return (
    <div className="space-y-6 pt-2">
      <div className="p-4 bg-muted/50 rounded-lg border border-border">
        <div className="text-base font-bold text-primary">{product.name}</div>
        <div className="text-xs text-muted-foreground uppercase font-medium">
          {product.brand} • <span className="text-foreground">Stock: {product.stock}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant={type === "IN" ? "secondary" : "outline"}
            className={`h-14 flex-col gap-1 border-2 transition-all ${type === "IN" ? "border-secondary ring-2 ring-secondary/20" : "border-border hover:border-secondary/50"}`}
            onClick={() => setType("IN")}
          >
            <ArrowUpRight className="w-5 h-5" /> 
            <span className="text-xs font-bold">STOCK IN</span>
          </Button>
          <Button
            type="button"
            variant={type === "OUT" ? "destructive" : "outline"}
            className={`h-14 flex-col gap-1 border-2 transition-all ${type === "OUT" ? "border-destructive ring-2 ring-destructive/20" : "border-border hover:border-destructive/50"}`}
            onClick={() => setType("OUT")}
          >
            <ArrowDownLeft className="w-5 h-5" />
            <span className="text-xs font-bold">STOCK OUT</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              placeholder={type === "IN" ? "Supplier" : "Customer"} 
              className="h-11" 
            />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button 
            type="button" 
            variant="ghost" 
            className="flex-1 h-12" 
            onClick={onComplete}
            disabled={loading}
          >
            Close
          </Button>
          <Button 
            type="submit" 
            className={`flex-[2] h-12 text-lg font-bold shadow-lg ${type === "IN" ? "bg-secondary text-secondary-foreground hover:bg-secondary/90" : "bg-primary text-primary-foreground hover:bg-primary/90"}`} 
            disabled={loading}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : `Confirm ${type}`}
          </Button>
        </div>
      </form>

      <Separator />

      <div className="space-y-3">
        <h3 className="text-sm font-bold flex items-center justify-between text-muted-foreground">
          <span className="flex items-center gap-2">
            <HistoryIcon className="w-4 h-4" /> Recent Activity
          </span>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 px-2"
            onClick={() => setIsDeleteDialogOpen(true)}
          >
            <Trash2 className="w-4 h-4 mr-1" /> Delete Item
          </Button>
        </h3>
        
        <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
          {transactions.length === 0 ? (
            <div className="text-center py-8 text-xs text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
              No previous transactions found for this item.
            </div>
          ) : (
            transactions.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-white border shadow-sm">
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-full ${t.type === 'IN' ? 'bg-secondary/10' : 'bg-destructive/10'}`}>
                    {t.type === 'IN' ? (
                      <ArrowUpRight className="w-4 h-4 text-secondary" />
                    ) : (
                      <ArrowDownLeft className="w-4 h-4 text-destructive" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-tight">{t.type}</div>
                    <div className="text-[11px] text-muted-foreground truncate max-w-[120px]">{t.party}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-black ${t.type === 'IN' ? 'text-secondary' : 'text-destructive'}`}>
                    {t.type === 'IN' ? '+' : '-'}{t.quantity}
                  </div>
                  <div className="text-[10px] text-muted-foreground font-medium">
                    {t.timestamp ? format(t.timestamp.toDate(), "MMM d, HH:mm") : "..."}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" /> Confirm Deletion
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-4">
              <p>
                Are you sure you want to delete <strong>{product.name}</strong>? This will remove the item from your inventory permanently.
              </p>
              <div className="space-y-2">
                <Label htmlFor="delete-confirm" className="text-foreground">Type <span className="font-black text-primary">123</span> to confirm:</Label>
                <Input 
                  id="delete-confirm"
                  value={deleteConfirmValue}
                  onChange={(e) => setDeleteConfirmValue(e.target.value)}
                  placeholder="123"
                  className="border-primary/20 focus-visible:ring-primary"
                  autoComplete="off"
                />
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteConfirmValue("")}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteConfirmValue !== "123"}
              onClick={handleDeleteProduct}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              Delete Product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
