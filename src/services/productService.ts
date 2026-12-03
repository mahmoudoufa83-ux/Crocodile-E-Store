import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

import { db } from "../firebase";
import {
  restListCollection,
  withTimeout,
} from "./firestoreRest";
import type { Product } from "../context/ProductContext";

const productsRef = collection(db, "products");

export async function getProducts(): Promise<Product[]> {
  try {
    const snapshot = await withTimeout(
      getDocs(productsRef),
      7000
    );

    return snapshot.docs.map((document) => ({
      ...(document.data() as Omit<Product, "id">),
      id: document.id,
    })) as Product[];
  } catch (error) {
    /*
     * قناة Firestore المباشرة فشلت
     * أو خدت وقت طويل، فبنقرأ من
     * REST بدل ما المتجر يفضل فاضي.
     */

    console.warn(
      "Products: Firestore SDK failed, using REST",
      error
    );

    const documents =
      await restListCollection("products");

    return documents as unknown as Product[];
  }
}

export async function addProduct(product: Product) {
  const { id, ...data } = product;

  await addDoc(productsRef, data);
}

export async function updateProduct(product: Product) {
  const { id, ...data } = product;

  await updateDoc(
    doc(db, "products", String(id)),
    data
  );
}

export async function deleteProduct(id: string | number) {
  await deleteDoc(
    doc(db, "products", String(id))
  );
}