/*
 * =========================
 * PRODUCTS API
 * =========================
 *
 * قراءة كتالوج المنتجات من مكان واحد
 * مشترك بين كل الزوار بدل ما كل متصفح
 * يقرأ الـ 216 منتج من Firestore لوحده.
 * النسخة بتتخزن على حافة الشبكة 5 دقايق،
 * فعدد القراءات بينزل جدًا والكتالوج ما
 * يبقاش فاضي لما الحصة اليومية تخلص.
 */

const PROJECT_ID = "crocodile-e-store-d104b";

const API_KEY =
  "AIzaSyAtihMBJyaqePkIaANrg1O-CKHXUFEa4Lo";

const BASE =
  `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}` +
  `/databases/(default)/documents/products`;

type Field = Record<string, unknown>;

function toValue(field: unknown): unknown {
  if (!field || typeof field !== "object") {
    return null;
  }

  const value = field as Record<string, unknown>;

  if (typeof value.stringValue === "string") {
    return value.stringValue;
  }

  if (value.integerValue !== undefined) {
    return Number(value.integerValue);
  }

  if (value.doubleValue !== undefined) {
    return Number(value.doubleValue);
  }

  if (value.booleanValue !== undefined) {
    return value.booleanValue;
  }

  if (value.timestampValue !== undefined) {
    return value.timestampValue;
  }

  if (value.nullValue !== undefined) {
    return null;
  }

  if (
    value.arrayValue &&
    typeof value.arrayValue === "object"
  ) {
    const array = value.arrayValue as {
      values?: unknown[];
    };

    return (array.values ?? []).map(toValue);
  }

  if (
    value.mapValue &&
    typeof value.mapValue === "object"
  ) {
    const map = value.mapValue as {
      fields?: Field;
    };

    return toFields(map.fields ?? {});
  }

  return null;
}

function toFields(fields: Field): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  Object.keys(fields).forEach((key) => {
    result[key] = toValue(fields[key]);
  });

  return result;
}

export default async function handler(
  request: any,
  response: any
) {
  try {
    const items: Record<string, unknown>[] = [];

    let pageToken = "";

    for (let page = 0; page < 4; page += 1) {
      const url =
        `${BASE}?pageSize=300&key=${API_KEY}` +
        (pageToken
          ? `&pageToken=${encodeURIComponent(pageToken)}`
          : "");

      const result = await fetch(url, {
        cache: "no-store",
      });

      if (!result.ok) {
        response.status(503).json({
          error: "unavailable",
        });

        return;
      }

      const body = (await result.json()) as {
        documents?: {
          name: string;
          fields?: Field;
        }[];
        nextPageToken?: string;
      };

      (body.documents ?? []).forEach((document) => {
        items.push({
          ...toFields(document.fields ?? {}),
          id: document.name.split("/").pop(),
        });
      });

      pageToken = body.nextPageToken ?? "";

      if (!pageToken) break;
    }

    response.setHeader(
      "Cache-Control",
      "public, s-maxage=900, stale-while-revalidate=86400"
    );

    response.status(200).json({
      count: items.length,
      items,
    });
  } catch (error) {
    response.status(503).json({
      error: "unavailable",
    });
  }
}
