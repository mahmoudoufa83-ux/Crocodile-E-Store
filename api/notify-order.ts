/*
 * =========================
 * NOTIFY ONE ORDER
 * =========================
 *
 * الشيك أوت بينادي هنا بعد ما
 * الأوردر يتكتب في Firestore،
 * وبتبعت له رقم الأوردر بس.
 *
 * السيرفر بيقرأ الأوردر بنفسه
 * (Admin SDK)، يبعت الرسالة،
 * وبعد ما تليجرام يقبلها بس
 * بيحوّل notified لـ true.
 *
 * لو حصل أي فشل، الأوردر بيفضل
 * موجود وnotified لسه false،
 * والـ sweep بياخده بعدين.
 */

import { getDb } from "./lib/admin.js";

import {
  buildOrderMessage,
  sendTelegramMessage,
} from "./lib/telegram.js";

import { assignOrderNumber } from "./lib/orderNumber.js";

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

  const orderId = String(
    request.body?.orderId ?? ""
  ).trim();

  if (!orderId) {
    response.status(400).json({
      success: false,
      message: "orderId is required.",
    });

    return;
  }

  try {
    const db = getDb();

    const ref = db
      .collection("orders")
      .doc(orderId);

    const snapshot = await ref.get();

    if (!snapshot.exists) {
      response.status(404).json({
        success: false,
        message: "Order not found.",
      });

      return;
    }

    const order = {
      id: snapshot.id,
      ...snapshot.data(),
    } as any;

    /*
     * رقم الطلب القصير (#1001…):
     * بيتحسب هنا على السيرفر جوه
     * transaction، قبل الإشعار، عشان
     * العميل يشوفه على طول.
     */
    let orderNumber: number | null = null;

    /*
     * لو الترقيم فشل لأي سبب، الإشعار
     * بيكمل عادي والرقم بيتملى بعدين.
     */
    try {
      orderNumber = await assignOrderNumber(
        orderId
      );
    } catch (numberError) {
      console.error(
        "Order numbering failed",
        numberError
      );
    }

    /* اتبعتت قبل كده */
    if (order.notified === true) {
      response.status(200).json({
        success: true,
        already: true,
        orderNumber,
      });

      return;
    }

    const result = await sendTelegramMessage(
      buildOrderMessage(order)
    );

    if (!result.ok) {
      await ref.set(
        {
          notifyError:
            result.error ?? "unknown",
          notifyAttemptAt:
            new Date().toISOString(),
        },
        { merge: true }
      );

      response.status(502).json({
        success: false,
        message:
          result.error ?? "Telegram failed.",
      });

      return;
    }

    await ref.set(
      {
        notified: true,
        notifiedAt: new Date().toISOString(),
        notifyError: null,
      },
      { merge: true }
    );

    response.status(200).json({
      success: true,
      already: false,
      orderNumber,
    });
  } catch (error: any) {
    response.status(500).json({
      success: false,
      message:
        error?.message ?? "Notification failed.",
    });
  }
}
