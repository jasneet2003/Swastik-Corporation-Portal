
import {
  collection,
  addDoc,
  doc,
  runTransaction,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export interface Product {
  id: string;
  name: string;
  brand: string;
  stock: number;
  min: number;
}

export interface Transaction {
  id: string;
  product_id: string;
  type: "IN" | "OUT";
  qty: number;
  party: string;
  timestamp: Timestamp;
}

/**
 * Add a new product to the products collection.
 */
export async function addProduct(product: Omit<Product, "id">) {
  try {
    const docRef = await addDoc(collection(db, "products"), product);
    return docRef.id;
  } catch (e) {
    console.error("Error adding product: ", e);
    throw e;
  }
}

/**
 * Log a transaction and atomically update product stock level.
 */
export async function logTransaction(
  productId: string,
  type: "IN" | "OUT",
  qty: number,
  party: string
) {
  const productRef = doc(db, "products", productId);
  const transactionRef = collection(db, "transactions");

  try {
    await runTransaction(db, async (transaction) => {
      const productDoc = await transaction.get(productRef);
      if (!productDoc.exists()) {
        throw new Error("Product does not exist!");
      }

      const currentStock = productDoc.data().stock || 0;
      const newStock = type === "IN" ? currentStock + qty : currentStock - qty;

      if (type === "OUT" && newStock < 0) {
        throw new Error("Insufficient stock for this transaction.");
      }

      // Update product stock
      transaction.update(productRef, { stock: newStock });

      // Log transaction
      const newTransactionDoc = doc(transactionRef);
      transaction.set(newTransactionDoc, {
        product_id: productId,
        type,
        qty,
        party,
        timestamp: serverTimestamp(),
      });
    });
  } catch (e) {
    console.error("Transaction failed: ", e);
    throw e;
  }
}

/**
 * Set up real-time listener for products.
 */
export function subscribeToProducts(callback: (products: Product[]) => void) {
  const q = query(collection(db, "products"), orderBy("name"));
  return onSnapshot(q, (snapshot) => {
    const products = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Product[];
    callback(products);
  });
}

/**
 * Set up real-time listener for transactions.
 */
export function subscribeToTransactions(callback: (transactions: Transaction[]) => void) {
  const q = query(collection(db, "transactions"), orderBy("timestamp", "desc"));
  return onSnapshot(q, (snapshot) => {
    const transactions = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Transaction[];
    callback(transactions);
  });
}
