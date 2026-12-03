/*
 * يبني public/catalog-snapshot.json من Firestore.
 * بيشتغل من GitHub Actions كل يوم، ومن الملف
 * المحلي لو الـ quota واقف.
 *
 * الاستخدام:
 *   node scripts/build-catalog-snapshot.mjs
 *   node scripts/build-catalog-snapshot.mjs --from-file dump.json
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

const PROJECT_ID = "crocodile-e-store-d104b";
const API_KEY = "AIzaSyAtihMBJyaqePkIaANrg1O-CKHXUFEa4Lo";
const OUT = "public/catalog-snapshot.json";

const fromIndex = process.argv.indexOf("--from-file");
const fromFile =
  fromIndex > -1 ? process.argv[fromIndex + 1] : null;

function toValue(field) {
  if (!field || typeof field !== "object") return null;

  if (typeof field.stringValue === "string") return field.stringValue;
  if (field.integerValue !== undefined) return Number(field.integerValue);
  if (field.doubleValue !== undefined) return Number(field.doubleValue);
  if (field.booleanValue !== undefined) return field.booleanValue;
  if (field.timestampValue !== undefined) return field.timestampValue;
  if (field.nullValue !== undefined) return null;

  if (field.arrayValue) {
    return (field.arrayValue.values ?? []).map(toValue);
  }

  if (field.mapValue) {
    return toFields(field.mapValue.fields ?? {});
  }

  return null;
}

function toFields(fields) {
  const out = {};
  for (const key of Object.keys(fields ?? {})) {
    out[key] = toValue(fields[key]);
  }
  return out;
}

function docToItem(doc) {
  return {
    ...toFields(doc.fields ?? {}),
    id: doc.name.split("/").pop(),
  };
}

async function fetchAll() {
  const items = [];
  let pageToken = "";

  for (let page = 0; page < 4; page += 1) {
    const url =
      `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}` +
      `/databases/(default)/documents/products?pageSize=300&key=${API_KEY}` +
      (pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : "");

    const res = await fetch(url);

    if (!res.ok) {
      throw new Error(`Firestore ${res.status}: ${await res.text()}`);
    }

    const body = await res.json();

    for (const doc of body.documents ?? []) {
      items.push(docToItem(doc));
    }

    pageToken = body.nextPageToken ?? "";
    if (!pageToken) break;
  }

  return items;
}

async function main() {
  let items;

  if (fromFile) {
    const raw = JSON.parse(await readFile(fromFile, "utf8"));
    items = (raw.documents ?? raw).map(docToItem);
  } else {
    items = await fetchAll();
  }

  if (!items.length) {
    throw new Error("empty catalog - refusing to overwrite the snapshot");
  }

  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(items), "utf8");

  console.log(`wrote ${items.length} products to ${OUT}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
