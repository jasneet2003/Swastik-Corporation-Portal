
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { aiProductNamingAssistant } from "@/ai/flows/ai-product-naming-assistant";
import { addProduct } from "@/lib/inventory-service";
import { Wand2, Loader2, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { useFirebase, useUser } from "@/firebase";

export function AddProductForm() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const [description, setDescription] = useState("");
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [stock, setStock] = useState("0");
  const [min, setMin] = useState("5");
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const { toast } = useToast();

  const handleAiAssistant = async () => {
    if (!description) return;
    setAiLoading(true);
    try {
      const result = await aiProductNamingAssistant({ description });
      setSuggestions(result.suggestedNames);
      toast({ title: "AI Suggestions Ready", description: "Select a name from the list below." });
    } catch (error) {
      toast({ variant: "destructive", title: "AI Error", description: "Failed to fetch suggestions." });
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) return;

    setLoading(true);
    try {
      await addProduct(firestore, user.uid, {
        name,
        brand,
        stock: Number(stock),
        min: Number(min),
      });
      toast({ title: "Product Added", description: `${name} has been added to inventory.` });
      setName("");
      setBrand("");
      setStock("0");
      setMin("5");
      setDescription("");
      setSuggestions([]);
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to add product." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-md border-none bg-white/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <Plus className="w-5 h-5 text-primary" /> New Product Entry
        </CardTitle>
        <CardDescription>Add new items to the hydraulic shop catalog</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label className="text-muted-foreground flex items-center justify-between">
            AI Assistant Description
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleAiAssistant} 
              disabled={aiLoading || !description}
              className="text-primary hover:text-primary/80 h-auto p-0"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4 mr-1" />}
              Get Suggestions
            </Button>
          </Label>
          <Input 
            placeholder="e.g., High pressure hose for heavy duty pumps"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {suggestions.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {suggestions.map((s) => (
                <Badge 
                  key={s} 
                  variant="secondary" 
                  className="cursor-pointer hover:bg-secondary/80 px-3 py-1"
                  onClick={() => setName(s)}
                >
                  {s}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label htmlFor="name">Product Name</Label>
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label htmlFor="brand">Brand</Label>
              <Input id="brand" required value={brand} onChange={(e) => setBrand(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stock">Initial Stock</Label>
              <Input id="stock" type="number" required value={stock} onChange={(e) => setStock(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="min">Min Threshold</Label>
              <Input id="min" type="number" required value={min} onChange={(e) => setMin(e.target.value)} />
            </div>
          </div>
          <Button type="submit" className="w-full h-12 text-lg font-semibold bg-primary hover:bg-primary/90" disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
            Save Product
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
