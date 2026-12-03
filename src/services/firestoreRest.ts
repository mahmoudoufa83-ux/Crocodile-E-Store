/*
 * =========================
 * FIRESTORE REST FALLBACK
 * =========================
 *
 * أحيانًا قناة الاتصال المباشرة
 * بتاعة Firestore بتفشل (شبكة
 * الشركة أو متصفح بيمنعها)، وساعتها
 * الموقع بيبقى فاضي من غير منتجات.
 *
 * الدالة دي بتقرأ نفس البيانات من
 * واجهة Firestore REST، واللي
 * شغالة على نفس الشبكة في الحالة دي.
 */

const PROJECT_ID = "crocodile-e-store-d104b";

const API_KEY =
  "AIzaSyAtihMBJyaqePkIaANrg1O-CKHXUFEa4Lo";

const BASE_URL =
  `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}` +
  `/databases/(default)/documents`;

type FirestoreValue = Record<string, unknown>;

function decodeValue(
  value: FirestoreValue
): unknown {
  if ("stringValue" in value) {
    return value.stringValue;
  }

  if ("integerValue" in value) {
    return Number(value.integerValue);
  }

  if ("doubleValue" in value) {
    return Number(value.doubleValue);
  }

  if ("booleanValue" in value) {
    return value.booleanValue;
  }

  if ("timestampValue" in value) {
    return value.timestampValue;
  }

  if ("nullValue" in value) {
    return null;
  }

  if ("arrayValue" in value) {
    const array = value.arrayValue as {
      values?: FirestoreValue[];
    };

    return (array.values ?? []).map(
      decodeValue
    );
  }

  if ("mapValue" in value) {
    const map = value.mapValue as {
      fields?: Record<string, FirestoreValue>;
    };

    return decodeFields(map.fields ?? {});
  }

  return null;
}

function decodeFields(
  fields: Record<string, FirestoreValue>
): Record<string, unknown> {
  const result: Record<string, unknown> =
    {};

  Object.keys(fields).forEach((key) => {
    result[key] = decodeValue(
      fields[key]
    );
  });

  return result;
}

type RestDocument = {
  name: string;
  fields?: Record<string, FirestoreValue>;
};

function documentId(
  name: string
): string {
  return name.split("/").pop() ?? "";
}

/*
 * كل مستندات مجموعة، بصفحات لو
 * العدد أكبر من صفحة واحدة.
 */

export async function restListCollection(
  collectionName: string
): Promise<
  Array<Record<string, unknown> & {
    id: string;
  }>
> {
  const documents: RestDocument[] = [];

  let pageToken = "";

  for (let page = 0; page < 10; page += 1) {
    const url =
      `${BASE_URL}/${collectionName}` +
      `?pageSize=300&key=${API_KEY}` +
      (pageToken
        ? `&pageToken=${encodeURIComponent(
            pageToken
          )}`
        : "");

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(
        `Firestore REST ${response.status}`
      );
    }

    const data = (await response.json()) as {
      documents?: RestDocument[];
      nextPageToken?: string;
    };

    documents.push(...(data.documents ?? []));

    pageToken = data.nextPageToken ?? "";

    if (!pageToken) break;
  }

  return documents.map((document) => ({
    ...decodeFields(document.fields ?? {}),
    id: documentId(document.name),
  }));
}

/*
 * مستند واحد بالمسار، مثال:
 * "settings/site"
 */

export async function restGetDocument(
  path: string
): Promise<Record<string, unknown> | null> {
  const response = await fetch(
    `${BASE_URL}/${path}?key=${API_KEY}`
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Firestore REST ${response.status}`
    );
  }

  const data = (await response.json()) as RestDocument;

  return decodeFields(data.fields ?? {});
}

/*
 * بنستنى قراءة Firestore مدة محدودة،
 * وبعدها نروح على REST بدل ما الصفحة
 * تفضل فاضية.
 */

export function withTimeout<T>(
  promise: Promise<T>,
  milliseconds: number
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      window.setTimeout(
        () =>
          reject(
            new Error("timeout")
          ),
        milliseconds
      );
    }),
  ]);
}
