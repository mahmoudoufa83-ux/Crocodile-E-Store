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

/*
 * الكتالوج بييجي من /api/products:
 * نسخة واحدة مشتركة ومتخزنة على حافة
 * الشبكة، فالقراءات على Firestore بتقل
 * جدًا والكتالوج ما يبقاش فاضي لما
 * الحصة اليومية تخلص.
 */
async function getProductsFromApi(): Promise<
  Product[]
> {
  const response = await fetch("/api/products", {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) return [];

  const body = (await response.json()) as {
    items?: Product[];
  };

  return Array.isArray(body.items)
    ? body.items
    : [];
}

export async function getProducts(): Promise<Product[]> {
  try {
    const fromApi = await getProductsFromApi();

    if (fromApi.length) {
      return fromApi;
    }
  } catch (error) {
    console.warn(
      "Products: API route failed, trying Firestore",
      error
    );
  }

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