
import {
  collection,
  doc,
  runTransaction,
  serverTimestamp,
  query,
  orderBy,
  where,
  getDocs,
  writeBatch,
  onSnapshot,
  Timestamp,
  Firestore,
  setDoc,
} from "firebase/firestore";

export interface Product {
  id: string;
  name: string;
  brand: string;
  stock: number;
  min: number;
}

export interface Transaction {
  id: string;
  productId: string;
  type: "IN" | "OUT";
  quantity: number;
  party: string;
  timestamp: Timestamp;
}

/**
 * Add a new product to the user's products collection.
 */
export async function addProduct(db: Firestore, userId: string, productData: Omit<Product, "id">) {
  const productsRef = collection(db, "users", userId, "products");
  const newProductRef = doc(productsRef);
  const product = {
    ...productData,
    id: newProductRef.id,
  };
  await setDoc(newProductRef, product);
  return newProductRef.id;
}

/**
 * Log a transaction and atomically update product stock level.
 */
export async function logTransaction(
  db: Firestore,
  userId: string,
  productId: string,
  type: "IN" | "OUT",
  quantity: number,
  party: string
) {
  const productRef = doc(db, "users", userId, "products", productId);
  const transactionsRef = collection(db, "users", userId, "transactions");

  try {
    await runTransaction(db, async (transaction) => {
      const productDoc = await transaction.get(productRef);
      if (!productDoc.exists()) {
        throw new Error("Product does not exist!");
      }

      const currentStock = productDoc.data().stock || 0;
      const newStock = type === "IN" ? currentStock + quantity : currentStock - quantity;

      if (type === "OUT" && newStock < 0) {
        throw new Error("Insufficient stock for this transaction.");
      }

      // Update product stock
      transaction.update(productRef, { stock: newStock });

      // Log transaction
      const newTransactionDoc = doc(transactionsRef);
      transaction.set(newTransactionDoc, {
        id: newTransactionDoc.id,
        productId,
        type,
        quantity,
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
 * Deletes a product and all its associated transactions.
 */
export async function deleteProductWithHistory(db: Firestore, userId: string, productId: string) {
  const productRef = doc(db, "users", userId, "products", productId);
  const transactionsRef = collection(db, "users", userId, "transactions");
  
  // Find all transactions for this specific product ID
  const q = query(transactionsRef, where("productId", "==", productId));
  const snapshot = await getDocs(q);

  const batch = writeBatch(db);
  
  // Add all found transactions to the deletion batch
  snapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });
  
  // Add the product itself to the deletion batch
  batch.delete(productRef);
  
  // Commit the batch atomically
  return batch.commit();
}

/**
 * Set up real-time listener for products.
 */
export function subscribeToProducts(db: Firestore, userId: string, callback: (products: Product[]) => void) {
  const q = query(collection(db, "users", userId, "products"), orderBy("name"));
  return onSnapshot(q, (snapshot) => {
    const products = snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    })) as Product[];
    callback(products);
  });
}

/**
 * Set up real-time listener for transactions.
 */
export function subscribeToTransactions(db: Firestore, userId: string, callback: (transactions: Transaction[]) => void) {
  const q = query(collection(db, "users", userId, "transactions"), orderBy("timestamp", "desc"));
  return onSnapshot(q, (snapshot) => {
    const transactions = snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    })) as Transaction[];
    callback(transactions);
  });
}
