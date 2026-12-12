/*
 * =========================
 * FIREBASE ADMIN
 * =========================
 *
 * قراءة وكتابة الأوردرات من السيرفر
 * (Vercel) بمفتاح الخدمة اللي في
 * متغيّر البيئة FIREBASE_SERVICE_ACCOUNT.
 *
 * المفتاح ده بيقدر يقرأ ويكتب كل
 * الداتابيز، فمكانه الوحيد هو
 * متغيّرات البيئة على Vercel.
 */

import {
  initializeApp,
  getApps,
  cert,
} from "firebase-admin/app";

import { getFirestore } from "firebase-admin/firestore";

import { getAuth } from "firebase-admin/auth";

function readServiceAccount(): any {
  const raw =
    process.env.FIREBASE_SERVICE_ACCOUNT;

  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    /* أحيانًا بيتحفظ base64 */
    try {
      return JSON.parse(
        Buffer.from(raw, "base64").toString(
          "utf8"
        )
      );
    } catch {
      return null;
    }
  }
}

export function getDb() {
  if (!getApps().length) {
    const serviceAccount =
      readServiceAccount();

    if (!serviceAccount) {
      throw new Error(
        "FIREBASE_SERVICE_ACCOUNT is not configured."
      );
    }

    initializeApp({
      credential: cert(serviceAccount),
    });
  }

  return getFirestore();
}

/*
 * الطلب جاي من لوحة التحكم؟ لازم
 * التوكن بتاع المستخدم، ودور المستخدم
 * يكون admin في مجموعة users.
 */
export async function isAdminRequest(
  request: any
): Promise<boolean> {
  const header = String(
    request?.headers?.authorization ?? ""
  );

  if (!header.startsWith("Bearer ")) {
    return false;
  }

  const token = header.slice(7).trim();

  if (!token) return false;

  try {
    const db = getDb();

    const decoded = await getAuth().verifyIdToken(
      token
    );

    const user = await db
      .collection("users")
      .doc(decoded.uid)
      .get();

    return (
      user.exists &&
      user.data()?.role === "admin"
    );
  } catch {
    return false;
  }
}

/* استدعاء الـ cron بيتأكد بالسر */
export function isCronRequest(
  request: any
): boolean {
  const secret = process.env.CRON_SECRET;

  if (!secret) return false;

  const header = String(
    request?.headers?.authorization ?? ""
  );

  return header === `Bearer ${secret}`;
}
