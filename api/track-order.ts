/*
 * =========================
 * TRACK ONE ORDER
 * =========================
 *
 * العميل بيدوّر برقم الطلب القصير
 * (#1001) أو بالـ id القديم الطويل.
 *
 * بيرجع بيانات الكارت بس: مفيش
 * تليفون ولا عنوان ولا إيميل ولا
 * userId. اسم العميل أول كلمة بس.
 */

import { getDb } from "./lib/admin.js";

function publicOrder(doc: any) {
  const data = doc.data() ?? {};

  const items = Array.isArray(data.items)
    ? data.items.map((item: any) => ({
        id: item?.id ?? "",

        name: String(item?.name ?? ""),

        quantity: Number(item?.quantity ?? 0),

        price: Number(item?.price ?? 0),

        /*
         * بعض الصور محفوظة base64 جوه
         * الأوردر، وده بيكبّر الرد
         * من غير لزوم. بنبعتها فاضية
         * والكارت بيحط مكانها مربع.
         */
        image: String(item?.image ?? "")
          .startsWith("data:")
          ? ""
          : String(item?.image ?? ""),
      }))
    : [];

  return {
    id: doc.id,

    orderNumber:
      typeof data.orderNumber === "number"
        ? data.orderNumber
        : null,

    date: String(data.date ?? ""),

    status: String(data.status ?? "Pending"),

    items,

    total: Number(data.total ?? 0),

    shippingCost: Number(data.shippingCost ?? 0),

    collectionFee: Number(
      data.collectionFee ?? 0
    ),

    finalTotal: Number(data.finalTotal ?? 0),

    paymentMethod: String(
      data.paymentMethod ?? ""
    ),
  };
}

export default async function handler(
  request: any,
  response: any
) {
  const raw = String(
    request.query?.q ??
      request.query?.id ??
      ""
  ).trim();

  const query = raw.replace(/^#/, "");

  /*
   * آخر ٤ أرقام من موبايل العميل.
   * الأرقام متسلسلة وسهلة التخمين،
   * فمش بنرجّع تفاصيل طلب برقم لوحده.
   */
  const phoneDigits = String(
    request.query?.p ?? ""
  ).replace(/\D/g, "");

  if (!query) {
    response.status(400).json({
      success: false,
      message: "q is required.",
    });

    return;
  }

  try {
    const db = getDb();

    let doc: any = null;

    /* رقم قصير */
    if (/^\d+$/.test(query)) {
      const byNumber = await db
        .collection("orders")
        .where(
          "orderNumber",
          "==",
          Number(query)
        )
        .limit(1)
        .get();

      if (!byNumber.empty) {
        doc = byNumber.docs[0];
      }
    }

    /* الـ id القديم (أو أي id) */
    if (!doc) {
      const byId = await db
        .collection("orders")
        .doc(query)
        .get();

      if (byId.exists) doc = byId;
    }

    /*
     * البحث بالرقم القصير: لازم آخر
     * ٤ أرقام تطابق. الرسالة واحدة
     * سواء الرقم غلط أو الموبايل غلط.
     */
    if (doc && /^\d+$/.test(query)) {
      const stored = String(
        doc.data()?.phone ?? ""
      ).replace(/\D/g, "");

      const provided = phoneDigits.slice(-4);

      if (
        provided.length < 4 ||
        stored.slice(-4) !== provided
      ) {
        doc = null;
      }
    }

    if (!doc) {
      response.status(404).json({
        success: false,
        message: "Order not found.",
      });

      return;
    }

    response.setHeader(
      "Cache-Control",
      "no-store"
    );

    response.status(200).json({
      success: true,
      order: publicOrder(doc),
    });
  } catch (error: any) {
    response.status(500).json({
      success: false,
      message: String(
        error?.message ?? "Failed."
      ),
    });
  }
}
