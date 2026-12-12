/*
 * فحص مؤقت لمشكلة تشغيل دوال السيرفر.
 * بيتشال بعد ما نخلص.
 */

export default async function handler(
  request: any,
  response: any
) {
  const out: any = { ok: true };

  try {
    const admin = await import(
      "firebase-admin/app"
    );

    out.firebaseAdmin =
      typeof admin.initializeApp;
  } catch (error: any) {
    out.ok = false;
    out.adminError =
      error?.message ?? String(error);
  }

  try {
    const lib = await import("./lib/admin.js");

    out.libAdmin = typeof lib.getDb;

    const db = lib.getDb();

    const snapshot = await db
      .collection("orders")
      .limit(1)
      .get();

    out.firestore = snapshot.size;
  } catch (error: any) {
    out.ok = false;
    out.dbError =
      error?.message ?? String(error);
  }

  out.node = process.version;

  response.status(200).json(out);
}
