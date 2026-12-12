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

/*
 * مفتاح الويب العام للمشروع (نفس اللي
 * في src/firebase.ts)، بنستخدمه في
 * فحص توكن المستخدم عن طريق REST.
 */
const FIREBASE_API_KEY =
  process.env.FIREBASE_API_KEY ??
  "AIzaSyAtihMBJyaqePkIaANrg1O-CKHXUFEa4Lo";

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
 * التحقق من توكن Firebase عن طريق
 * REST بدل firebase-admin/auth:
 * مكتبة jose اللي بتحتاجها auth
 * مش شغالة مع require في الـ runtime.
 */
async function verifyIdToken(
  token: string
): Promise<{ uid: string } | null> {
  try {
    const result = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          idToken: token,
        }),
      }
    );

    if (!result.ok) return null;

    const data: any = await result
      .json()
      .catch(() => null);

    const uid = data?.users?.[0]?.localId;

    return uid ? { uid } : null;
  } catch {
    return null;
  }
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
    const decoded = await verifyIdToken(token);

    if (!decoded) return false;

    const db = getDb();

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
