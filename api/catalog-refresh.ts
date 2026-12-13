/*
 * =========================
 * CATALOG REFRESH
 * =========================
 *
 * بعد أي تعديل من لوحة التحكم
 * (سعر، كمية، منتج جديد أو محذوف)
 * بنحدّث مستند الكتالوج المشترك
 * على طول، فالموقع يقراه في الطلب
 * اللي بعده بدل ما يستنى إعادة
 * البناء المجدولة.
 *
 * التكلفة: قراءة للمستند + قراءة
 * للمنتج اللي اتغير + كتابة واحدة.
 */

import { getDb } from "./lib/admin.js";

import { isAdminRequest } from "./lib/admin.js";

export default async function handler(
  request: any,
  response: any
) {
  if (request.method !== "POST") {
    response.status(405).json({
      success: false,
      message: "Method not allowed.",
    });

    return;
  }

  const allowed = await isAdminRequest(request);

  if (!allowed) {
    response.status(401).json({
      success: false,
      message: "Not allowed.",
    });

    return;
  }

  const productId = String(
    request.body?.productId ?? ""
  ).trim();

  const action =
    request.body?.action === "delete"
      ? "delete"
      : "upsert";

  try {
    const db = getDb();

    const catalogRef = db
      .collection("catalog")
      .doc("current");

    const catalogSnap = await catalogRef.get();

    let items: any[] = [];

    if (
      catalogSnap.exists &&
      Array.isArray(catalogSnap.data()?.items)
    ) {
      items = catalogSnap.data()!.items;
    } else {
      /* أول مرة: بنبني المستند من المنتجات */
      const all = await db
        .collection("products")
        .get();

      items = all.docs.map((doc: any) => ({
        id: doc.id,
        ...doc.data(),
      }));
    }

    if (action === "delete") {
      items = items.filter(
        (item) => String(item?.id) !== productId
      );
    } else {
      if (!productId) {
        response.status(400).json({
          success: false,
          message: "productId is required.",
        });

        return;
      }

      const productSnap = await db
        .collection("products")
        .doc(productId)
        .get();

      if (!productSnap.exists) {
        response.status(404).json({
          success: false,
          message: "Product not found.",
        });

        return;
      }

      const fresh = {
        id: productSnap.id,
        ...productSnap.data(),
      };

      const index = items.findIndex(
        (item) => String(item?.id) === productId
      );

      if (index >= 0) items[index] = fresh;
      else items.unshift(fresh);
    }

    const version =
      Number(catalogSnap.data()?.version ?? 0) + 1;

    await catalogRef.set(
      {
        items,
        updatedAt: Date.now(),
        version,
      },
      { merge: true }
    );

    response.setHeader(
      "Cache-Control",
      "no-store"
    );

    response.status(200).json({
      success: true,
      count: items.length,
      version,
    });
  } catch (error: any) {
    response.status(500).json({
      success: false,
      message: String(
        error?.message ?? "refresh failed"
      ).slice(0, 200),
    });
  }
}
