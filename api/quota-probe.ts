/*
 * مؤقت: فحص الكتابة لوحدها.
 * بيكتب مستند صغير في counters،
 * ومش بيلمس أرقام الأوردرات.
 */

import { getDb } from "./lib/admin.js";

export default async function handler(
  request: any,
  response: any
) {
  try {
    const db = getDb();

    try {
      await db
        .collection("counters")
        .doc("quotaprobe")
        .set(
          {
            at: new Date().toISOString(),
          },
          { merge: true }
        );

      response.status(200).json({
        write: "ok",
      });
    } catch (writeError: any) {
      response.status(200).json({
        write: String(
          writeError?.message ?? writeError
        ).slice(0, 200),
      });
    }
  } catch (error: any) {
    response.status(500).json({
      error: String(
        error?.message ?? error
      ).slice(0, 200),
    });
  }
}
