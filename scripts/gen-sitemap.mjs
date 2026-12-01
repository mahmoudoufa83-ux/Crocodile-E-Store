import fs from "node:fs";
import path from "node:path";

const SITE = "https://crocodilehp.com";
const OUT = path.join(process.cwd(), "public", "sitemap.xml");

const staticPaths = ["/", "/products", "/returns", "/terms"];

function readApiKey() {
  try {
    const src = fs.readFileSync(
      path.join(process.cwd(), "src", "firebase.ts"),
      "utf8"
    );
    const m = src.match(/AIza[0-9A-Za-z_-]{30,}/);
    return m ? m[0] : null;
  } catch {
    return null;
  }
}

async function fetchProducts(key) {
  const url =
    "https://firestore.googleapis.com/v1/projects/crocodile-e-store-d104b/databases/(default)/documents/products?pageSize=300&key=" +
    key;
  const res = await fetch(url);
  if (!res.ok) throw new Error("firestore " + res.status);
  const data = await res.json();
  const docs = data.documents || [];
  return docs.map((d) => ({
    id: d.name.split("/").pop(),
    price: Number(
      (d.fields && d.fields.price && d.fields.price.stringValue) ||
        (d.fields && d.fields.price && d.fields.price.integerValue) ||
        0
    ),
  }));
}

function build(products) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = staticPaths.map(
    (p) =>
      `  <url>\n    <loc>${SITE}${p}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n  </url>`
  );
  for (const p of products) {
    urls.push(
      `  <url>\n    <loc>${SITE}/product/${p.id}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n  </url>`
    );
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join(
    "\n"
  )}\n</urlset>\n`;
}

try {
  const key = readApiKey();
  if (!key) throw new Error("no api key");
  const products = await fetchProducts(key);
  if (!products.length) throw new Error("no products");
  fs.writeFileSync(OUT, build(products));
  console.log("sitemap: " + (products.length + staticPaths.length) + " urls");
} catch (err) {
  console.error("sitemap generation skipped: " + err.message);
  process.exit(0);
}
