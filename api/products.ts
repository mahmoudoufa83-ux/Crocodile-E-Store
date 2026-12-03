/*
 * =========================
 * PRODUCTS API
 * =========================
 *
 * الكتالوج بيتقدم من مستند واحد
 * (catalog/current) فيه كل المنتجات،
 * فقراءة الزائر بتكلف قراءة واحدة بس
 * بدل 216. المستند بيتجدد لما الأدمن
 * يعدل منتج، أو تلقائيًا كل 6 ساعات.
 *
 * لو Firestore وقع أو الحصة اليومية
 * خلصت، بنقدم آخر نسخة محفوظة في
 * public/catalog-snapshot.json عشان
 * المتجر ما يبقاش فاضي أبدًا.
 */

const PROJECT_ID = "crocodile-e-store-d104b";

const API_KEY =
  "AIzaSyAtihMBJyaqePkIaANrg1O-CKHXUFEa4Lo";

const DOCS =
  `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}` +
  `/databases/(default)/documents`;

const CATALOG_DOC = `${DOCS}/catalog/current?key=${API_KEY}`;

const PRODUCTS_COLLECTION =
  `${DOCS}/products?pageSize=300&key=${API_KEY}`;

/* المستند بيتجدد كل 6 ساعات كحد أقصى */
const MAX_AGE_MS = 6 * 60 * 60 * 1000;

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

/* كل المنتجات من الـ collection - 216 قراءة */
async function readCollection(): Promise<
  Record<string, unknown>[]
> {
  const items: Record<string, unknown>[] = [];

  let pageToken = "";

  for (let page = 0; page < 4; page += 1) {
    const url =
      PRODUCTS_COLLECTION +
      (pageToken
        ? `&pageToken=${encodeURIComponent(pageToken)}`
        : "");

    const result = await fetch(url, {
      cache: "no-store",
    });

    if (!result.ok) {
      throw new Error(
        `collection ${result.status}`
      );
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

  return items;
}

/* مستند واحد فيه الكتالوج كله - قراءة واحدة */
async function readCatalogDoc(): Promise<{
  items: Record<string, unknown>[];
  updatedAt: number;
} | null> {
  const result = await fetch(CATALOG_DOC, {
    cache: "no-store",
  });

  if (!result.ok) return null;

  const body = (await result.json()) as {
    fields?: Field;
  };

  const fields = toFields(body.fields ?? {});

  const items = Array.isArray(fields.items)
    ? (fields.items as Record<string, unknown>[])
    : [];

  if (!items.length) return null;

  return {
    items,
    updatedAt: Number(fields.updatedAt) || 0,
  };
}

/* آخر نسخة محفوظة مع الموقع - عمرها ما بتفشل */
async function readSnapshot(
  request: any
): Promise<Record<string, unknown>[]> {
  const host =
    request.headers?.["x-forwarded-host"] ||
    request.headers?.host;

  if (!host) return [];

  const result = await fetch(
    `https://${host}/catalog-snapshot.json`,
    { cache: "no-store" }
  );

  if (!result.ok) return [];

  const body = await result.json();

  return Array.isArray(body) ? body : [];
}

export default async function handler(
  request: any,
  response: any
) {
  let source = "doc";
  let items: Record<string, unknown>[] = [];
  let staleDoc: Record<string, unknown>[] = [];

  /* 1) المستند المشترك: قراءة واحدة */
  try {
    const catalog = await readCatalogDoc();

    if (catalog) {
      staleDoc = catalog.items;

      if (Date.now() - catalog.updatedAt < MAX_AGE_MS) {
        items = catalog.items;
      }
    }
  } catch {
    /* بنكمل للخطة اللي بعدها */
  }

  /* 2) المستند قديم أو مش موجود: نقرأ المنتجات */
  if (!items.length) {
    try {
      items = await readCollection();

      if (!items.length && staleDoc.length) {
        items = staleDoc;
        source = "stale-doc";
      } else {
        source = "collection";
      }
    } catch {
      if (staleDoc.length) {
        items = staleDoc;
        source = "stale-doc";
      }
    }
  }

  /* 3) Firestore واقع أو الحصة خلصت: النسخة المحفوظة */
  if (!items.length) {
    try {
      items = await readSnapshot(request);
      source = "snapshot";
    } catch {
      items = [];
    }
  }

  if (!items.length) {
    response.setHeader(
      "Cache-Control",
      "public, s-maxage=60"
    );

    response.status(503).json({
      error: "unavailable",
    });

    return;
  }

  /*
   * قراءة المستند رخيصة، فبنسمح
   * بتحديث سريع. إعادة البناء من
   * المنتجات غالية، فبتتخزن 6 ساعات.
   */
  response.setHeader(
    "Cache-Control",
    source === "collection"
      ? "public, s-maxage=21600, stale-while-revalidate=86400"
      : source === "snapshot"
        ? "public, s-maxage=300, stale-while-revalidate=86400"
        : "public, s-maxage=60, stale-while-revalidate=86400"
  );

  response.status(200).json({
    count: items.length,
    source,
    items,
  });
}
