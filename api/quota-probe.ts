/*
 * مؤقت: فحص لو الكتابة على Firestore
 * شغالة ولا واقفة مع القراءة.
 * بيكتب قيمة آمنة: آخر رقم أوردر
 * مستخدم فعلاً، فمش بيبوّظ الترقيم.
 */

import { getDb } from "./lib/admin.js";

export default async function handler(
  request: any,
  response: any
) {
  try {
    const db = getDb();

    let read = "ok";
    let write = "not attempted";
    let value: number | null = null;

    try {
      const snap = await db
        .collection("orders")
        .where("orderNumber", ">=", 1001)
        .orderBy("orderNumber", "desc")
        .limit(1)
        .get();

      value = snap.empty
        ? 1000
        : Number(snap.docs[0].data().orderNumber);
    } catch (readError: any) {
      read = String(
        readError?.message ?? readError
      ).slice(0, 160);
    }

    if (read === "ok") {
      try {
        await db
          .collection("counters")
          .doc("orders")
          .set({ last: value }, { merge: true });

        write = "ok";
      } catch (writeError: any) {
        write = String(
          writeError?.message ?? writeError
        ).slice(0, 160);
      }
    }

    response.status(200).json({
      read,
      write,
      value,
    });
  } catch (error: any) {
    response.status(500).json({
      error: String(
        error?.message ?? error
      ).slice(0, 200),
    });
  }
}
