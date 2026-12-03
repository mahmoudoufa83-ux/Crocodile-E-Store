/*
 * =========================
 * PRODUCT LINK PREVIEW
 * =========================
 *
 * لما حد يبعت لينك منتج على واتساب
 * أو فيسبوك، البوت بيقرأ وسمات
 * Open Graph من HTML. الصفحة عندنا
 * بتتبني في المتصفح، فالبوت كان
 * بيشوف بيانات الموقع العامة بس.
 *
 * الدالة دي بترجع نفس صفحة الموقع
 * بس بعد ما تحط اسم المنتج وصورته
 * وسعره في الوسمات، فاللينك يظهر
 * بكارت المنتج.
 */

const PROJECT_ID = "crocodile-e-store-d104b";

const API_KEY =
  "AIzaSyAtihMBJyaqePkIaANrg1O-CKHXUFEa4Lo";

const SITE = "https://crocodilehp.com";

const DEFAULT_TITLE =
  "Crocodile Print Solutions | كروكودايل للأحبار";

const DEFAULT_DESCRIPTION =
  "طابعات وأحبار وتونر من كروكودايل للأحبار في مصر.";

const DEFAULT_IMAGE = `${SITE}/og-image.png`;

type FirestoreValue = Record<string, unknown>;

function text(
  fields: Record<string, FirestoreValue>,
  key: string
): string {
  const value = fields?.[key];

  if (!value) return "";

  if (typeof value.stringValue === "string") {
    return value.stringValue;
  }

  if (value.integerValue !== undefined) {
    return String(value.integerValue);
  }

  if (value.doubleValue !== undefined) {
    return String(value.doubleValue);
  }

  return "";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function replaceMeta(
  html: string,
  attribute: string,
  key: string,
  content: string
): string {
  const pattern = new RegExp(
    `(<meta\\s+${attribute}="${key}"\\s+content=")[^"]*(")`,
    "i"
  );

  if (pattern.test(html)) {
    return html.replace(
      pattern,
      `$1${escapeHtml(content)}$2`
    );
  }

  return html;
}

export default async function handler(
  request: any,
  response: any
) {
  const id =
    (request.query && request.query.id) || "";

  let title = DEFAULT_TITLE;
  let description = DEFAULT_DESCRIPTION;
  let image = DEFAULT_IMAGE;

  if (id) {
    try {
      const url =
        `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}` +
        `/databases/(default)/documents/products/${encodeURIComponent(
          String(id)
        )}?key=${API_KEY}`;

      const productResponse = await fetch(url);

      if (productResponse.ok) {
        const document = (await productResponse.json()) as {
          fields?: Record<string, FirestoreValue>;
        };

        const fields = document.fields ?? {};

        const name = text(fields, "name");
        const price = text(fields, "price");
        const productImage =
          text(fields, "image") ||
          text(fields, "imageUrl");

        if (name) {
          title = `${name} | كروكودايل للأحبار`;

          /*
           * اسم قصير للوصف: أول جزء
           * قبل أي "|" في اسم المنتج،
           * عشان الوصف مايبقاش طويل.
           */

          const shortName =
            name.split("|")[0].trim() ||
            name;

          const priceLine = price
            ? `${Number(price).toLocaleString(
                "en-US"
              )} جنيه. `
            : "";

          const inStock =
            text(fields, "stock") !== "" &&
            Number(text(fields, "stock")) <= 0;

          description = inStock
            ? `${priceLine}${shortName}. متاح في كروكودايل للأحبار، كلمنا للتوفير.`
            : `${priceLine}${shortName}. متوفر في كروكودايل للأحبار مع توصيل لكل محافظات مصر.`;
        }

        if (productImage) {
          image = productImage.startsWith("http")
            ? productImage
            : `${SITE}/${productImage.replace(/^\/+/, "")}`;
        }
      }
    } catch (error) {
      /* في حالة أي خطأ بنرجع بيانات الموقع العامة */
    }
  }

  const origin =
    request.headers && request.headers.host
      ? `https://${request.headers.host}`
      : SITE;

  let html = "";

  try {
    const page = await fetch(`${origin}/index.html`, {
      cache: "no-store",
    });

    html = await page.text();
  } catch (error) {
    response.status(500).send("Preview unavailable");
    return;
  }

  const canonical = id
    ? `${SITE}/product/${encodeURIComponent(String(id))}`
    : SITE;

  html = html.replace(
    /<title>[^<]*<\/title>/i,
    `<title>${escapeHtml(title)}</title>`
  );

  html = replaceMeta(
    html,
    "property",
    "og:title",
    title
  );

  html = replaceMeta(
    html,
    "property",
    "og:description",
    description
  );

  html = replaceMeta(
    html,
    "property",
    "og:url",
    canonical
  );

  html = replaceMeta(
    html,
    "property",
    "og:image",
    image
  );

  html = replaceMeta(
    html,
    "property",
    "og:type",
    id ? "product" : "website"
  );

  html = replaceMeta(
    html,
    "name",
    "twitter:title",
    title
  );

  html = replaceMeta(
    html,
    "name",
    "twitter:description",
    description
  );

  html = replaceMeta(
    html,
    "name",
    "twitter:image",
    image
  );

  html = replaceMeta(
    html,
    "name",
    "description",
    description
  );

  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"/i,
    `<link rel="canonical" href="${canonical}"`
  );

  response.setHeader(
    "Content-Type",
    "text/html; charset=utf-8"
  );

  /*
   * مدة قصيرة عن قصد: الصفحة دي بتشاور
   * على ملفات الموقع بأسماء متغيرة مع كل
   * نشر، فنسخة قديمة متخزنة معناها صفحات
   * مش بتفتح لحد ما يعمل تحديث.
   */
  response.setHeader(
    "Cache-Control",
    "public, s-maxage=60, stale-while-revalidate=300"
  );

  response.status(200).send(html);
}
