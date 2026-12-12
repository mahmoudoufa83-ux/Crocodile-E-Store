/*
 * =========================
 * ORDER NUMBER
 * =========================
 *
 * رقم قصير للعميل (#1001، #1002…)
 * بيتحسب على السيرفر بس، جوه
 * transaction على مستند العدّاد،
 * عشان أوردرين في نفس اللحظة ما
 * ياخدوش نفس الرقم أبدًا.
 *
 * الـ id الطويل بيفضل زي ما هو في
 * Firestore، وبيتقبل في التتبع
 * زي الرقم القصير.
 */

import { getDb } from "./admin.js";

const COUNTERS = "counters";

const COUNTER_DOC = "orders";

const FIRST_NUMBER = 1001;

type Assigned = {
  assigned: number;

  last: number;
};

/*
 * رقم أوردر واحد. لو عنده رقم
 * بالفعل بيرجّعه زي ما هو.
 */
export async function assignOrderNumber(
  orderId: string
): Promise<number | null> {
  const db = getDb();

  const orderRef = db
    .collection("orders")
    .doc(orderId);

  return db.runTransaction(
    async (tx: any) => {
      const orderSnap = await tx.get(orderRef);

      if (!orderSnap.exists) return null;

      const current =
        orderSnap.data()?.orderNumber;

      if (typeof current === "number") {
        return current;
      }

      const counterRef = db
        .collection(COUNTERS)
        .doc(COUNTER_DOC);

      const counterSnap = await tx.get(
        counterRef
      );

      let last = FIRST_NUMBER - 1;

      if (counterSnap.exists) {
        last = Number(
          counterSnap.data()?.last ??
            FIRST_NUMBER - 1
        );
      } else {
        /* أول مرة: نكمل بعد آخر رقم موجود */
        const numbered = await tx.get(
          db
            .collection("orders")
            .where(
              "orderNumber",
              ">=",
              FIRST_NUMBER
            )
            .orderBy("orderNumber", "desc")
            .limit(1)
        );

        if (!numbered.empty) {
          last = Number(
            numbered.docs[0].data()
              .orderNumber
          );
        }
      }

      const next = last + 1;

      tx.set(
        counterRef,
        { last: next },
        { merge: true }
      );

      tx.update(orderRef, {
        orderNumber: next,
      });

      return next;
    }
  );
}

/*
 * الأوردرات القديمة اللي اتكتبت قبل
 * الأرقام: بتاخد أرقامها بالترتيب
 * الزمني، مرة واحدة بس. أي أوردر
 * عنده رقم بيتساب.
 */
export async function assignMissingOrderNumbers(): Promise<Assigned> {
  const db = getDb();

  const all = await db
    .collection("orders")
    .get();

  const missing = all.docs
    .filter(
      (doc: any) =>
        typeof doc.data().orderNumber !==
        "number"
    )
    .sort((a: any, b: any) =>
      String(a.data().date ?? "").localeCompare(
        String(b.data().date ?? "")
      )
    );

  if (missing.length === 0) {
    return { assigned: 0, last: 0 };
  }

  return db.runTransaction(
    async (tx: any) => {
      const counterRef = db
        .collection(COUNTERS)
        .doc(COUNTER_DOC);

      const counterSnap = await tx.get(
        counterRef
      );

      let last = FIRST_NUMBER - 1;

      if (counterSnap.exists) {
        last = Number(
          counterSnap.data()?.last ??
            FIRST_NUMBER - 1
        );
      } else {
        const numbered = await tx.get(
          db
            .collection("orders")
            .where(
              "orderNumber",
              ">=",
              FIRST_NUMBER
            )
            .orderBy("orderNumber", "desc")
            .limit(1)
        );

        if (!numbered.empty) {
          last = Number(
            numbered.docs[0].data()
              .orderNumber
          );
        }
      }

      /*
       * كل القراءات الأول، بعدين
       * كل الكتابات (شرط Firestore).
       */
      const snapshots: any[] = [];

      for (const doc of missing) {
        const ref = db
          .collection("orders")
          .doc(doc.id);

        snapshots.push({
          ref,
          snap: await tx.get(ref),
        });
      }

      let assigned = 0;

      for (const item of snapshots) {
        if (!item.snap.exists) continue;

        if (
          typeof item.snap.data()
            ?.orderNumber === "number"
        ) {
          continue;
        }

        last += 1;

        tx.update(item.ref, {
          orderNumber: last,
        });

        assigned += 1;
      }

      tx.set(
        counterRef,
        { last },
        { merge: true }
      );

      return { assigned, last };
    }
  );
}
