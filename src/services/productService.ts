import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "../firebase";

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
  /*
   * الكتالوج من /api/products بس.
   * مفيش قراءة مباشرة من Firestore
   * في المتصفح، عشان ما حدش يقدر
   * يسحب الكتالوج بالمفتاح العام
   * ويستهلك حصة اليوم.
   */
  const fromApi = await getProductsFromApi();

  if (fromApi.length) {
    return fromApi;
  }

  throw new Error("catalog_unavailable");
}

/*
 * بعد أي كتابة، بنبلّغ السيرفر يحدّث
 * مستند الكتالوج اللي الموقع بيقرا
 * منه، عشان التعديل يبان على طول.
 */
async function refreshCatalog(
  productId: string,
  action: "upsert" | "delete"
) {
  try {
    const token =
      await auth.currentUser?.getIdToken();

    const response = await fetch(
      "/api/catalog-refresh",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token
            ? { Authorization: `Bearer ${token}` }
            : {}),
        },
        body: JSON.stringify({
          productId,
          action,
        }),
      }
    );

    if (!response.ok) {
      console.warn(
        "Catalog refresh failed",
        response.status
      );
    }
  } catch (error) {
    console.warn("Catalog refresh failed", error);
  }
}

export async function addProduct(product: Product) {
  const { id, ...data } = product;

  const created = await addDoc(productsRef, data);

  await refreshCatalog(created.id, "upsert");
}

export async function updateProduct(product: Product) {
  const { id, ...data } = product;

  await updateDoc(
    doc(db, "products", String(id)),
    data
  );

  await refreshCatalog(String(id), "upsert");
}

export async function deleteProduct(id: string | number) {
  await deleteDoc(
    doc(db, "products", String(id))
  );

  await refreshCatalog(String(id), "delete");
}