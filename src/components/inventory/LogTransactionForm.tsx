
"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { logTransaction, Product, Transaction } from "@/lib/inventory-service";
import { ArrowUpRight, ArrowDownLeft, Loader2, History as HistoryIcon, Trash2, AlertTriangle, Calendar, User, Package, ChevronDown } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";

interface Props {
  product: Product;
  transactions: Transaction[];
  onComplete: () => void;
}

export function LogTransactionForm({ product, transactions, onComplete }: Props) {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const [type, setType] = useState<"IN" | "OUT" | null>(null);
  const [qty, setQty] = useState("1");
  const [party, setParty] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteConfirmValue, setDeleteConfirmValue] = useState("");
  const { toast } = useToast();
  
  const deleteInputRef = useRef<HTMLInputElement>(null);

  // Fix for nested dialog focus issues: explicitly focus the input when the alert dialog opens
  useEffect(() => {
    if (isDeleteDialogOpen) {
      const timer = setTimeout(() => {
        deleteInputRef.current?.focus();
      }, 150); // Slight delay for the animation to settle
      return () => clearTimeout(timer);
    }
  }, [isDeleteDialogOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore || !type) return;

    setLoading(true);
    try {
      await logTransaction(firestore, user.uid, product.id, type, Number(qty), party);
      toast({ 
        title: "Transaction Successful", 
        description: `Successfully logged ${type} of ${qty} units for ${product.name}.` 
      });
      setQty("1");
      setParty("");
      setType(null); // Reset after completion to collapse form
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
    <div className="space-y-6">
      {/* Product Summary Header */}
      <div className="p-5 bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl border border-primary/10 shadow-sm">
        <div className="flex justify-between items-start mb-2">
          <div>
            <div className="text-lg font-black text-primary leading-tight">{product.name}</div>
            <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider">{product.brand}</div>
          </div>
          <Badge variant={product.stock <= product.min ? "destructive" : "secondary"} className="h-6">
            <Package className="w-3 h-3 mr-1" /> {product.stock} Units
          </Badge>
        </div>
        <div className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
          <AlertTriangle className="w-3 h-3 text-amber-500" />
          ALERT AT {product.min} UNITS OR BELOW
        </div>
      </div>

      {/* Movement Selection - Prioritizing STOCK OUT */}
      <div className="space-y-4">
        <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Stock Action</Label>
        <div className="grid grid-cols-2 gap-4">
          <Button
            type="button"
            variant="outline"
            className={`h-24 flex-col gap-2 border-2 transition-all rounded-2xl ${
              type === "OUT" 
                ? "border-destructive bg-destructive/5 text-destructive hover:bg-destructive/10 shadow-md ring-2 ring-destructive/20" 
                : "border-border text-muted-foreground opacity-70 hover:opacity-100"
            }`}
            onClick={() => setType("OUT")}
          >
            <ArrowDownLeft className={`w-8 h-8 ${type === "OUT" ? "scale-110" : ""}`} />
            <span className="text-xs font-black tracking-widest">STOCK OUT</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            className={`h-24 flex-col gap-2 border-2 transition-all rounded-2xl ${
              type === "IN" 
                ? "border-secondary bg-secondary/5 text-secondary hover:bg-secondary/10 shadow-md ring-2 ring-secondary/20" 
                : "border-border text-muted-foreground opacity-70 hover:opacity-100"
            }`}
            onClick={() => setType("IN")}
          >
            <ArrowUpRight className={`w-8 h-8 ${type === "IN" ? "scale-110" : ""}`} /> 
            <span className="text-xs font-black tracking-widest">STOCK IN</span>
          </Button>
        </div>
      </div>

      {/* Expanded Transaction Details Form */}
      {type && (
        <form onSubmit={handleSubmit} className="space-y-5 animate-in slide-in-from-top-4 fade-in duration-300">
          <div className="p-4 bg-muted/30 rounded-2xl border border-dashed border-muted-foreground/30">
            <div className="flex items-center gap-2 mb-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
              <ChevronDown className="w-3 h-3" /> Transaction Input
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="qty" className="text-[10px] font-black text-muted-foreground ml-1 uppercase tracking-wider">Quantity</Label>
                <div className="relative">
                  <Package className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="qty" 
                    type="number" 
                    required 
                    value={qty} 
                    min="1" 
                    onChange={(e) => setQty(e.target.value)} 
                    className="h-12 pl-10 text-lg font-black border-2 focus-visible:ring-primary/20 rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="party" className="text-[10px] font-black text-muted-foreground ml-1 uppercase tracking-wider">
                  {type === "IN" ? "Supplier Name" : "Customer Name"}
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="party" 
                    required 
                    value={party} 
                    onChange={(e) => setParty(e.target.value)} 
                    placeholder={type === "IN" ? "Supplier" : "Customer"} 
                    className="h-12 pl-10 border-2 focus-visible:ring-primary/20 rounded-xl" 
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button 
              type="button" 
              variant="ghost" 
              className="flex-1 h-12 font-bold text-muted-foreground rounded-xl" 
              onClick={() => setType(null)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className={`flex-[2] h-12 text-lg font-black shadow-lg rounded-xl transition-transform active:scale-95 ${
                type === "IN" 
                  ? "bg-secondary text-secondary-foreground hover:bg-secondary/90" 
                  : "bg-primary text-primary-foreground hover:bg-primary/90"
              }`} 
              disabled={loading}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : `CONFIRM ${type}`}
            </Button>
          </div>
        </form>
      )}

      <Separator className="my-6" />

      {/* Item Ledger (History) Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <HistoryIcon className="w-4 h-4 text-primary" /> Item Ledger
          </h3>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-destructive hover:text-destructive hover:bg-destructive/5 h-8 px-2 font-bold rounded-lg"
            onClick={() => {
              setDeleteConfirmValue("");
              setIsDeleteDialogOpen(true);
            }}
          >
            <Trash2 className="w-4 h-4 mr-1" /> Delete Product
          </Button>
        </div>
        
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted-foreground/20">
          {transactions.length === 0 ? (
            <div className="text-center py-10 rounded-2xl border-2 border-dashed bg-muted/5">
              <HistoryIcon className="w-8 h-8 mx-auto mb-2 text-muted-foreground/30" />
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-tighter">No transactions recorded</p>
            </div>
          ) : (
            transactions.map((t) => (
              <div key={t.id} className="group relative flex items-center justify-between p-4 rounded-2xl bg-white border-2 border-transparent hover:border-primary/10 hover:shadow-md transition-all">
                <div className="flex items-center gap-4">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full ${t.type === 'IN' ? 'bg-secondary/10' : 'bg-destructive/10'}`}>
                    {t.type === 'IN' ? (
                      <ArrowUpRight className="w-5 h-5 text-secondary" />
                    ) : (
                      <ArrowDownLeft className="w-5 h-5 text-destructive" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-black text-foreground uppercase tracking-tight">{t.party}</div>
                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-bold mt-0.5">
                      <Calendar className="w-3 h-3" />
                      {t.timestamp ? format(t.timestamp.toDate(), "MMM d, yyyy • HH:mm") : "Recording..."}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-black leading-none ${t.type === 'IN' ? 'text-secondary' : 'text-destructive'}`}>
                    {t.type === 'IN' ? '+' : '-'}{t.quantity}
                  </div>
                  <div className="text-[10px] font-black text-muted-foreground uppercase tracking-tighter mt-1">Units</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="max-w-md rounded-2xl p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-3 text-destructive text-xl font-black">
              <div className="p-2 bg-destructive/10 rounded-full">
                <AlertTriangle className="w-6 h-6" />
              </div>
              DELETION SECURITY
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-4 pt-2">
              <p className="text-foreground font-medium">
                Warning: You are permanently removing <span className="font-black underline">{product.name}</span>. This action wipes the item and its entire transaction ledger.
              </p>
              <div className="space-y-3 bg-muted/50 p-4 rounded-xl border">
                <Label htmlFor="delete-confirm" className="text-xs font-black text-muted-foreground uppercase tracking-widest">
                  Type <span className="text-destructive font-black">123</span> to confirm:
                </Label>
                <Input 
                  id="delete-confirm"
                  ref={deleteInputRef}
                  value={deleteConfirmValue}
                  onChange={(e) => setDeleteConfirmValue(e.target.value)}
                  placeholder="---"
                  className="h-12 border-2 text-center text-xl font-black tracking-[0.5em] focus-visible:ring-destructive/20 focus-visible:border-destructive uppercase rounded-xl"
                  autoComplete="off"
                />
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4 gap-2">
            <AlertDialogCancel 
              className="rounded-xl font-bold h-11 border-2"
              onClick={() => {
                setDeleteConfirmValue("");
                setIsDeleteDialogOpen(false);
              }}
            >
              CANCEL
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteConfirmValue !== "123"}
              onClick={handleDeleteProduct}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-xl h-11 font-black shadow-lg disabled:opacity-30 transition-all"
            >
              DELETE PERMANENTLY
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
