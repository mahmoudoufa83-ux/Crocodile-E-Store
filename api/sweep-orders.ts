/*
 * =========================
 * SWEEP MISSED ORDERS
 * =========================
 *
 * أي أوردر notified بتاعه لسه
 * false (يعني الإشعار ما وصلش)
 * بيتاخد هنا ويتبعت.
 *
 * بينشغل من مكانين:
 * - cron يومي على Vercel.
 * - لما الأدمن يفتح صفحة
 *   الأوردرات، عشان اللي فات
 *   يتلحق على طول.
 *
 * مش بيلمس غير أوردرات آخر 7
 * أيام، عشان الأوردرات القديمة
 * ما تعملش زحمة في الشات أول مرة.
 */

import {
  getDb,
  isAdminRequest,
  isCronRequest,
} from "./lib/admin.js";

import {
  buildOrderMessage,
  sendTelegramMessage,
} from "./lib/telegram.js";

import { assignMissingOrderNumbers } from "./lib/orderNumber.js";

const MAX_ORDERS = 25;

const MAX_AGE_MS =
  7 * 24 * 60 * 60 * 1000;

export default async function handler(
  request: any,
  response: any
) {
  const cron = isCronRequest(request);

  const admin = cron
    ? false
    : await isAdminRequest(request);

  if (!cron && !admin) {
    response.status(401).json({
      success: false,
      message: "Not allowed.",
    });

    return;
  }

  try {
    const db = getDb();

    /*
     * أرقام الأوردرات القديمة اللي
     * اتكتبت قبل الأرقام: بتتملى مرة
     * واحدة، والصفحة دي بتتنادى من
     * لوحة التحكم كل مرة.
     */
    try {
      await assignMissingOrderNumbers();
    } catch (numberError) {
      console.error(
        "Order numbering failed",
        numberError
      );
    }

    const cutoff = Date.now() - MAX_AGE_MS;

    const snapshot = await db
      .collection("orders")
      .where("notified", "==", false)
      .limit(MAX_ORDERS)
      .get();

    const pending = snapshot.docs.filter(
      (doc) => {
        const date = Date.parse(
          String(doc.get("date") ?? "")
        );

        return (
          Number.isFinite(date) && date >= cutoff
        );
      }
    );

    let sent = 0;
    let failed = 0;

    for (const doc of pending) {
      const order = {
        id: doc.id,
        ...doc.data(),
      } as any;

      const result = await sendTelegramMessage(
        buildOrderMessage(order)
      );

      if (result.ok) {
        await doc.ref.set(
          {
            notified: true,
            notifiedAt:
              new Date().toISOString(),
            notifyError: null,
          },
          { merge: true }
        );

        sent += 1;
      } else {
        await doc.ref.set(
          {
            notifyError:
              result.error ?? "unknown",
            notifyAttemptAt:
              new Date().toISOString(),
          },
          { merge: true }
        );

        failed += 1;
      }
    }

    response.status(200).json({
      success: true,
      checked: pending.length,
      sent,
      failed,
    });
  } catch (error: any) {
    response.status(500).json({
      success: false,
      message: error?.message ?? "Sweep failed.",
    });
  }
}
