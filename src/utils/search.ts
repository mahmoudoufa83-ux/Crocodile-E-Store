import type { Product } from "../types/Product";
import { PRINTER_COMPATIBILITY } from "../data/printerCompatibility";

/*
 * =========================
 * SEARCH HELPERS
 * =========================
 *
 * - Arabic queries find English product names
 *   (برنتر -> printer, حبر -> ink, تونر -> toner ...)
 * - Arabic-Indic digits (٠١٢٣) are treated as 0-9
 * - Products that fit each other are linked by
 *   their model codes (89A, W1510A, L8050 ...):
 *   a printer search also surfaces its inks/toners,
 *   and an ink/toner search surfaces its printer.
 */

const ARABIC_DIACRITICS =
  /[\u064B-\u0652\u0670\u0640]/g;

const ARABIC_DIGITS =
  "٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹";

/**
 * Normalize text for searching:
 * lowercase, drop diacritics, unify Arabic letters,
 * convert Arabic digits, strip punctuation.
 */
export function normalize(
  value: string
): string {
  if (!value) return "";

  let text = value.toLowerCase();

  text = text.replace(ARABIC_DIACRITICS, "");

  text = text
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي");

  text = text.replace(
    /[٠-٩۰-۹]/g,
    (digit) =>
      String(ARABIC_DIGITS.indexOf(digit) % 10)
  );

  text = text.replace(
    /[^a-z0-9\u0600-\u06FF]+/g,
    " "
  );

  return text.trim();
}

/*
 * Arabic (and a few English) words mapped to the
 * words actually written in the product names.
 */
const RAW_TERMS: [string, string[]][] = [
  ["برنتر", ["printer"]],
  ["برنترز", ["printer"]],
  ["برنترات", ["printer"]],
  ["طابعه", ["printer"]],
  ["طابعات", ["printer"]],
  ["ماكينه", ["printer"]],
  ["ماكينات", ["printer"]],
  ["مكنه", ["printer"]],
  ["مكن", ["printer"]],
  ["حبر", ["ink"]],
  ["احبار", ["ink"]],
  ["حبره", ["ink"]],
  ["انك", ["ink"]],
  ["تونر", ["toner"]],
  ["تونرات", ["toner"]],
  ["تونرز", ["toner"]],
  ["توتر", ["toner"]],
  ["حبر جاف", ["toner"]],
  ["بودره", ["toner"]],
  ["ريبون", ["ribbon"]],
  ["شريط", ["ribbon"]],
  ["اشرطه", ["ribbon"]],
  ["خرطوشه", ["cartridge", "toner"]],
  ["خراطيش", ["cartridge"]],
  ["كارتريدج", ["cartridge"]],
  ["كاتريدج", ["cartridge"]],
  ["ورق", ["paper"]],
  ["اوراق", ["paper"]],
  ["اصلي", ["original"]],
  ["اوريجنال", ["original"]],
  ["متوافق", ["compatible"]],
  ["كومباتيبل", ["compatible"]],
  ["ملون", ["color", "colour"]],
  ["الوان", ["color", "colour"]],
  ["اسود", ["black"]],
  ["اتش بي", ["hp"]],
  ["اتشبي", ["hp"]],
  ["كانون", ["canon"]],
  ["برذر", ["brother"]],
  ["برازر", ["brother"]],
  ["ابسون", ["epson"]],
  ["ايبسون", ["epson"]],
  ["ليزر", ["laser"]],
  ["سامسونج", ["samsung"]],
  ["سامسونغ", ["samsung"]],
  ["توشيبا", ["toshiba"]],
  ["طبع", ["print"]],
  ["طباعه", ["print"]],
];

const TERMS: Record<string, string[]> = {};

RAW_TERMS.forEach(([word, mapped]) => {
  TERMS[normalize(word)] = mapped;
});

const CATEGORY_WORDS = new Set([
  "printer",
  "ink",
  "toner",
  "ribbon",
  "paper",
  "cartridge",
]);

/* Codes that look like a model but are not one. */
const NOISE_CODES = new Set([
  "a3",
  "a4",
  "a5",
  "b5",
  "2in1",
  "3in1",
  "4in1",
  "1in1",
]);

function stripArabicArticle(
  word: string
): string {
  if (word.length > 3 && word.startsWith("ال")) {
    return word.slice(2);
  }

  return word;
}

/**
 * Turn a query into the words used by product names.
 * "برنتر اتش بي" -> ["printer", "hp"]
 */
export function queryTokens(
  query: string
): string[] {
  const normalized = normalize(query);

  if (!normalized) return [];

  const parts = normalized.split(" ");

  const tokens: string[] = [];

  for (
    let i = 0;
    i < parts.length;
    i++
  ) {
    const part = parts[i];

    const pair =
      i + 1 < parts.length
        ? `${part} ${parts[i + 1]}`
        : "";

    if (pair && TERMS[pair]) {
      tokens.push(...TERMS[pair]);
      i++;
      continue;
    }

    const withoutArticle =
      stripArabicArticle(part);

    const mapped =
      TERMS[part] ||
      TERMS[withoutArticle];

    if (mapped) {
      tokens.push(...mapped);
    } else {
      tokens.push(part);

      if (withoutArticle !== part) {
        tokens.push(withoutArticle);
      }
    }
  }

  return Array.from(
    new Set(tokens.filter(Boolean))
  );
}

const haystackCache = new WeakMap<
  Product,
  string
>();

/*
 * =========================
 * PRINTER MODEL KEYS
 * =========================
 *
 * الزائر بيكتب موديل الطابعة اللي عنده
 * (M404dn، L3150، HL-L2350DW) وعايز
 * يشوف الحبر أو التونر اللي يشتغل
 * عليها، حتى لو الطابعة نفسها مش
 * موجودة في المتجر.
 *
 * بنطلع من كل منتج "مفاتيح موديل" من
 * الاسم والوصف والمواصفات، وبنقارن
 * بيها، مع مراعاة إن نفس الموديل
 * بيتكتب بأشكال مختلفة:
 *   M404dn / M404 / m404 DN
 *   HL-L2350DW / HL L2350DW / L2350
 */

const keyCache = new WeakMap<
  Product,
  Set<string>
>();

function modelKeyVariants(
  word: string
): string[] {
  const variants: string[] = [word];

  /*
   * موديلات كتير بتنتهي بحروف زيادة
   * (dn، dw، cdw، n) والعميل بيكتب
   * الأساس بس.
   */
  const base = word.replace(
    /[a-z]+$/,
    ""
  );

  if (
    base !== word &&
    base.length >= 3 &&
    /\d/.test(base)
  ) {
    variants.push(base);
  }

  return variants;
}

export function modelKeys(
  text: string
): Set<string> {
  const words = normalize(text)
    .split(" ")
    .filter(Boolean);

  const keys = new Set<string>();

  words.forEach((word, index) => {
    const hasLetter = /[a-z]/.test(word);
    const hasDigit = /\d/.test(word);

    if (
      !hasDigit ||
      !hasLetter ||
      word.length < 3 ||
      word.length > 16 ||
      NOISE_CODES.has(word) ||
      /^\d+x\d+$/.test(word)
    ) {
      return;
    }

    modelKeyVariants(word).forEach((key) =>
      keys.add(key)
    );

    /*
     * "hl l2350dw" -> "hll2350dw"
     */
    const next = words[index + 1];

    if (
      hasLetter &&
      !hasDigit &&
      /^[a-z]{1,4}$/.test(word) &&
      next &&
      /^\d{2,5}/.test(next)
    ) {
      modelKeyVariants(
        word + next
      ).forEach((key) => keys.add(key));
    }
  });

  return keys;
}

function productKeys(
  product: Product
): Set<string> {
  const cached = keyCache.get(product);

  if (cached) return cached;

  const text = [
    product.name,
    product.description,
    Array.isArray(product.specs)
      ? product.specs.join(" ")
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  const keys = modelKeys(text);

  keyCache.set(product, keys);

  return keys;
}

/*
 * هل مفتاحين بيتكلموا عن نفس الموديل؟
 * بنقبل التطابق الكامل، أو إن واحد
 * منهم بداية للتاني بشرط يكون طويل
 * كفاية (4 حروف) عشان مايحصلش خلط.
 */
function sameModel(
  a: string,
  b: string
): boolean {
  if (a === b) return true;

  const shorter =
    a.length < b.length ? a : b;

  const longer =
    a.length < b.length ? b : a;

  return (
    shorter.length >= 4 &&
    longer.startsWith(shorter)
  );
}

const fullTextCache = new WeakMap<
  Product,
  string
>();

/*
 * كل نص المنتج (اسم + وصف + مواصفات)
 * للمقارنة بالموديلات والأرقام.
 */
function fullText(product: Product): string {
  const cached = fullTextCache.get(product);

  if (cached !== undefined) return cached;

  const text = normalize(
    [
      product.name,
      product.brand,
      product.category,
      product.description,
      Array.isArray(product.specs)
        ? product.specs.join(" ")
        : "",
    ]
      .filter(Boolean)
      .join(" ")
  );

  fullTextCache.set(product, text);

  return text;
}

function productHaystack(
  product: Product
): string {
  const cached = haystackCache.get(product);

  if (cached !== undefined) return cached;

  const text = normalize(
    [
      product.name,
      product.brand,
      product.category,
      product.description,
    ]
      .filter(Boolean)
      .join(" ")
  );

  haystackCache.set(product, text);

  return text;
}

/**
 * Model codes inside a product name:
 * 89A, CF289A, W1510A, L8050, 203S ...
 * (a letter and a digit together, not A4 / 3in1).
 */
export function modelCodes(
  name: string
): string[] {
  const words = normalize(name).split(" ");

  const codes = words.filter(
    (word) =>
      word.length >= 2 &&
      word.length <= 12 &&
      /[a-z]/.test(word) &&
      /\d/.test(word) &&
      !NOISE_CODES.has(word) &&
      !/^\d+x\d+$/.test(word)
  );

  /*
   * Some names split the model into two words
   * ("LQ 350", "MFP 4103 dw"). Join them so they
   * match the written form ("lq350").
   */
  for (let i = 0; i + 1 < words.length; i++) {
    const first = words[i];
    const second = words[i + 1];

    const firstIsPrefix =
      /^[a-z]{1,4}$/.test(first);

    const secondIsNumber =
      /^\d{1,4}$/.test(second);

    if (firstIsPrefix && secondIsNumber) {
      codes.push(first + second);
    }
  }

  return Array.from(new Set(codes));
}

function scoreProduct(
  product: Product,
  tokens: string[],
  phrase: string
): number {
  if (!tokens.length) return 0;

  const haystack =
    productHaystack(product);

  const name = normalize(
    product.name || ""
  );

  const category = normalize(
    product.category || ""
  );

  const inHaystack = tokens.every(
    (token) => haystack.includes(token)
  );

  if (!inHaystack) return 0;

  const inName = tokens.every((token) =>
    name.includes(token)
  );

  let score = inName ? 60 : 30;

  /*
   * A model number written early in the name
   * ("EPSON EcoTank L3210 ...") is a closer match
   * than one buried at the end of a long cartridge
   * title, so it ranks above it.
   */
  const positions = tokens
    .map((token) => name.indexOf(token))
    .filter((index) => index >= 0);

  if (positions.length) {
    score += Math.max(
      0,
      24 - Math.min(...positions)
    );
  }

  if (phrase && name.includes(phrase)) {
    score += 60;
  } else if (
    phrase &&
    haystack.includes(phrase)
  ) {
    score += 25;
  }

  const categoryTokens = tokens.filter(
    (token) => CATEGORY_WORDS.has(token)
  );

  if (
    categoryTokens.length &&
    categoryTokens.some(
      (token) =>
        category === token ||
        category === `${token}s`
    )
  ) {
    score += 40;
  }

  return score;
}

/**
 * Does this product match the query?
 * Used by the home page product strip.
 */
export function matchesQuery(
  product: Product,
  query: string
): boolean {
  const tokens = queryTokens(query);

  if (!tokens.length) return true;

  return (
    scoreProduct(
      product,
      tokens,
      tokens.join(" ")
    ) > 0
  );
}

/**
 * نتايج البحث بالموديل + المنتجات اللي
 * تتركب معاها (الحبر أو التونر بتاعها)
 * والطابعة نفسها لو موجودة عندنا.
 */
function withModelMatches(
  products: Product[],
  matched: Product[],
  relatedLimit: number
): Product[] {
  const matchedIds = new Set(
    matched.map((product) => String(product.id))
  );

  const keys = new Set<string>();

  matched.forEach((product) => {
    productKeys(product).forEach((key) =>
      keys.add(key)
    );
  });

  const related: Product[] = [];

  for (const product of products) {
    if (related.length >= relatedLimit) break;

    if (matchedIds.has(String(product.id))) {
      continue;
    }

    const productKeysList = productKeys(product);

    for (const key of productKeysList) {
      let fits = false;

      for (const wanted of keys) {
        if (sameModel(wanted, key)) {
          fits = true;
          break;
        }
      }

      if (fits) {
        related.push(product);
        break;
      }
    }
  }

  return [...matched, ...related];
}


/*
 * =========================
 * COMPATIBILITY LOOKUP
 * =========================
 *
 * الزائر كتب موديل طابعة. بنشوف
 * الموديل ده في جدول التوافق
 * (المبني من صفحات الشركات
 * المصنعة) ونطلع كود الخرطوشة
 * اللي بتشتغل عليه.
 */
const PRINTER_FAMILIES = new Set([
  "deskjet",
  "envy",
  "officejet",
  "laserjet",
  "pagewide",
  "designjet",
  "smarttank",
  "ecotank",
  "workforce",
  "pixma",
  "maxify",
  "imageclass",
  "imagerunner",
  "hl",
  "dcp",
  "mfc",
]);

/* أرقام/أكواد الموديل في نص */
function modelNumbers(text: string): string[] {
  return normalize(text)
    .split(" ")
    .filter(
      (word) =>
        /\d/.test(word) &&
        word.length >= 3 &&
        word.length <= 16 &&
        !/^\d+x\d+$/.test(word)
    );
}

function printerFamilies(
  text: string
): Set<string> {
  return new Set(
    normalize(text)
      .split(" ")
      .filter((word) =>
        PRINTER_FAMILIES.has(word)
      )
  );
}

/*
 * "m404dn" -> "404dn" و"404" -> "404":
 * بنشيل بادئة الحروف عشان الرقم
 * لوحده يكفي.
 */
function modelCore(token: string): string {
  return token.replace(/^[a-z]+/, "");
}

function modelCoreMatch(
  a: string,
  b: string
): boolean {
  const coreA = modelCore(a);
  const coreB = modelCore(b);

  if (!coreA || !coreB) return false;

  if (coreA === coreB) {
    return coreA.length >= 3;
  }

  const shorter =
    coreA.length <= coreB.length
      ? coreA
      : coreB;

  const longer =
    coreA.length <= coreB.length
      ? coreB
      : coreA;

  if (shorter.length < 3) return false;

  /*
   * "404" مع "404dn" أيوه، لكن
   * "404" مع "4040" لأ: الباقي
   * لازم يكون حروف بس.
   */
  return (
    longer.startsWith(shorter) &&
    /^[a-z]{1,3}$/.test(
      longer.slice(shorter.length)
    )
  );
}

/* موديلين لنفس الطابعة؟ */
function numbersMatch(
  a: string,
  b: string
): boolean {
  if (a === b) return true;

  /*
   * الزائر بيكتب رقم الموديل بس:
   * "404" لازم تلاقي M404dn،
   * و"404dn" كمان. فبنقارن الرقم
   * والحروف اللي بعده من غير بادئة
   * الحروف (M / L / D ...).
   */
  if (modelCoreMatch(a, b)) return true;

  /*
   * "4155e" مع سيرies "4100":
   * نفس أول رقمين، والباقي رقم
   * الموديل.
   */
  const modelRe =
    /^(\d{2})\d{2}[a-z]{0,3}$/;

  const aSeries =
    /^(\d{2})00$/.exec(a);
  const bSeries =
    /^(\d{2})00$/.exec(b);

  if (aSeries && modelRe.test(b)) {
    return (
      modelRe.exec(b)?.[1] ===
      aSeries[1]
    );
  }

  if (bSeries && modelRe.test(a)) {
    return (
      modelRe.exec(a)?.[1] ===
      bSeries[1]
    );
  }



  const aLetters = /[a-z]/.test(a);
  const bLetters = /[a-z]/.test(b);

  if (aLetters || bLetters) {
    const shorter =
      a.length <= b.length ? a : b;

    const longer =
      a.length <= b.length ? b : a;

    if (longer.startsWith(shorter)) {
      if (shorter.length >= 4) {
        return true;
      }

      /*
       * "M28w" مع سيرies "M28".
       */
      if (
        shorter.length >= 3 &&
        /^[a-z]{1,3}$/.test(
          longer.slice(shorter.length)
        )
      ) {
        return true;
      }
    }

    /*
     * "107a" / "107w" مع سيرies
     * مكتوب "Laser 107".
     */
    const digitsOnly = /^\d{3,4}$/;

    return (
      digitsOnly.test(shorter) &&
      new RegExp(
        `^${shorter}[a-z]{1,3}$`
      ).test(longer)
    );
  }

  /*
   * السيرies: الصفحة الرسمية بتكتب
   * "DeskJet 2300" والسيرies دي
   * بتشمل 2320/2345... (نفس أول
   * رقمين).
   */
  const series =
    a.length === 4 && a.endsWith("00")
      ? a
      : b.length === 4 && b.endsWith("00")
        ? b
        : "";

  if (!series) return false;

  const other = series === a ? b : a;

  return (
    other.length === 4 &&
    other.slice(0, 2) ===
      series.slice(0, 2)
  );
}

/*
 * جودة التطابق بين رقم كتبه الزائر
 * وموديل في جدول التوافق:
 * 3 = نفس الرقم، 2 = نفس الموديل
 * بالحروف (2365 مع HL-L2365DW)،
 * 1 = تقريب سيرies (2365 مع
 * DeskJet 2300). التقريب بيتشال
 * لو فيه تطابق أحسن، عشان "2365"
 * ماتجيبش HP 305.
 */
function numberMatchQuality(
  query: string,
  printer: string
): number {
  const queryNumbers = modelNumbers(query);
  const printerNumbers =
    modelNumbers(printer);

  if (
    !queryNumbers.length ||
    !printerNumbers.length
  ) {
    return 0;
  }

  const queryFamilies =
    printerFamilies(query);
  const families =
    printerFamilies(printer);

  if (
    queryFamilies.size &&
    families.size
  ) {
    const sameFamily = [
      ...queryFamilies,
    ].some((family) =>
      families.has(family)
    );

    if (!sameFamily) return 0;
  }

  let quality = 0;

  queryNumbers.forEach((queryNumber) => {
    printerNumbers.forEach((printerNumber) => {
      /*
       * "W1510A" مش موديل Brother
       * DCP-1510: حروف الكود لازم تكون
       * موجودة في موديل الطابعة.
       */
      const queryLetters =
        queryNumber.match(/[a-z]/g) || [];

      const printerLetters = new Set(
        printerNumber.match(/[a-z]/g) || []
      );

      if (
        queryLetters.length &&
        !queryLetters.every((letter) =>
          printerLetters.has(letter)
        )
      ) {
        return;
      }

      if (
        modelCoreMatch(
          queryNumber,
          printerNumber
        )
      ) {
        quality = Math.max(quality, 2);
        return;
      }

      if (
        numbersMatch(
          queryNumber,
          printerNumber
        )
      ) {
        quality = Math.max(quality, 1);
      }
    });
  });

  return quality;
}


/* أسماء البراندات زي ما الزائر بيكتبها */
const BRAND_WORDS: Record<string, string[]> = {
  hp: ["hp", "hewlett", "packard"],
  canon: ["canon"],
  epson: ["epson"],
  brother: ["brother"],
  samsung: ["samsung"],
  toshiba: ["toshiba"],
};

function compatibilityCartridges(
  query: string,
  minQuality = 0
): { brand: string; code: string }[] {
  const found: {
    brand: string;
    code: string;
    quality: number;
  }[] = [];

  const words = new Set(
    normalize(query).split(" ")
  );

  /*
   * لو الزائر كتب براند، الخرطوشة
   * لازم تكون من نفس البراند.
   */
  const queryBrands = Object.keys(
    BRAND_WORDS
  ).filter((brand) =>
    BRAND_WORDS[brand].some((word) =>
      words.has(word)
    )
  );

  PRINTER_COMPATIBILITY.forEach((entry) => {
    if (queryBrands.length) {
      const entryBrand = normalize(
        entry.brand
      );

      if (
        !queryBrands.includes(entryBrand)
      ) {
        return;
      }
    }

    const quality = entry.printers.reduce(
      (best, printer) =>
        Math.max(
          best,
          numberMatchQuality(query, printer)
        ),
      0
    );

    if (quality > 0) {
      found.push({
        brand: entry.brand,
        code: entry.code,
        quality,
      });
    }
  });

  const best = found.reduce(
    (top, item) => Math.max(top, item.quality),
    0
  );

  return found
    .filter(
      (item) =>
        item.quality === best &&
        item.quality >= minQuality
    )
    .map((item) => ({
      brand: item.brand,
      code: item.code,
    }));
}

/*
 * المنتجات اللي كودها مطابق
 * للخرطوشة اللي اتحددت.
 */
function productsForCartridges(
  products: Product[],
  cartridges: {
    brand: string;
    code: string;
  }[]
): Product[] {
  if (!cartridges.length) return [];

  return products.filter((product) => {
    const brand = normalize(
      product.brand || ""
    );

    const text = ` ${fullText(product)} `;

    return cartridges.some((cartridge) => {
      if (
        brand !==
        normalize(cartridge.brand)
      ) {
        return false;
      }

      const code = normalize(
        cartridge.code
      );

      /*
       * "953" في الجدول و"953XL" في
       * اسم المنتج: نفس الخرطوشة.
       */
      return text
        .split(" ")
        .some(
          (word) =>
            word === code ||
            (word.startsWith(code) &&
              /^(a|x|l|xl|xxl|xc|ac)$/.test(
                word.slice(code.length)
              ))
        );
    });
  });
}

/*
 * =========================
 * CARTRIDGE CODE SEARCH
 * =========================
 *
 * الزائر بيكتب كود الخرطوشة لوحده
 * ("103"، "59A"، "305"): الكود نفسه
 * ييجي الأول، بعده الطابعات اللي
 * بتشتغل عليه من جدول التوافق، وبعدها
 * النسخ اللي عليها حروف زيادة (103A،
 * 305XL). أي منتج فيه نفس الأرقام جوه
 * رقم أطول (4103، W2112A) بيتشال،
 * عشان مايزحمش النتيجة بكلام مالوش
 * علاقة.
 */
const CODE_WORD = /^\d{2,4}[a-z]{0,2}$/;

const CODE_SUFFIX =
  /^(a|x|l|xl|xxl|xc|ac|s)$/;

function productNameWords(
  product: Product
): string[] {
  return normalize(product.name || "")
    .split(" ")
    .filter(Boolean);
}

/* كلمات البراند زي ما الزائر بيكتبها */
function brandWords(): Set<string> {
  const words = new Set<string>();

  Object.keys(BRAND_WORDS).forEach(
    (brand) =>
      BRAND_WORDS[brand].forEach((word) =>
        words.add(word)
      )
  );

  return words;
}

/* البراندات اللي في البحث، بأسماء الجدول */
function queryBrandKeys(
  brands: string[]
): string[] {
  return Object.keys(BRAND_WORDS).filter(
    (brand) =>
      BRAND_WORDS[brand].some((word) =>
        brands.includes(word)
      )
  );
}

/*
 * البحث كود خرطوشة لوحده؟ بنشيل
 * البراند وكلمات زي "حبر" و"تونر"
 * وبعدها لازم يفضل كود واحد بس.
 */
function codeQuery(
  tokens: string[]
): { codes: string[]; brands: string[] } | null {
  const brandSet = brandWords();

  const brands = tokens.filter((token) =>
    brandSet.has(token)
  );

  const rest = tokens.filter(
    (token) =>
      !brandSet.has(token) &&
      !CATEGORY_WORDS.has(token)
  );

  if (rest.length !== 1) return null;

  const code = rest[0];

  if (!CODE_WORD.test(code)) return null;

  /*
   * "305XL" و"953XL": الكود الأصلي
   * الأول، وبعده الكود من غير حروف
   * السعة لو مفيش حاجة بالظبط.
   */
  const base = code.replace(
    /(xxl|xl|x|l)$/,
    ""
  );

  const codes =
    base !== code && /^\d{2,4}$/.test(base)
      ? [code, base]
      : [code];

  return { codes, brands };
}

function brandFits(
  product: Product,
  brandKeys: string[]
): boolean {
  if (!brandKeys.length) return true;

  return brandKeys.includes(
    normalize(product.brand || "")
  );
}

/* المنتجات اللي اسمها فيه الكود بالظبط */
function codeExactProducts(
  products: Product[],
  code: string,
  brandKeys: string[]
): Product[] {
  return products.filter(
    (product) =>
      brandFits(product, brandKeys) &&
      productNameWords(product).includes(code)
  );
}

/*
 * المنتجات اللي اسمها فيه الموديل ده
 * بالظبط أو بحروف زيادة (4103 مع
 * "4103dw").
 */
function productsWithNumberInName(
  products: Product[],
  code: string,
  brandKeys: string[]
): Product[] {
  return products.filter(
    (product) =>
      brandFits(product, brandKeys) &&
      productNameWords(product).some(
        (word) =>
          /\d/.test(word) &&
          word.length >= 3 &&
          word.length <= 16 &&
          (word === code ||
            modelCoreMatch(word, code))
      )
  );
}

/* نفس الكود بحروف زيادة: 103A، 305XL */
function codeVariantProducts(
  products: Product[],
  code: string,
  brandKeys: string[]
): Product[] {
  return products.filter(
    (product) =>
      brandFits(product, brandKeys) &&
      productNameWords(product).some(
        (word) =>
          word !== code &&
          word.startsWith(code) &&
          CODE_SUFFIX.test(
            word.slice(code.length)
          )
      )
  );
}

/*
 * أرقام الموديل في اسم طابعة: كلمة فيها
 * حروف وأرقام (l3350، m404dn)، أو رقم
 * لوحده بعد اسم عيلة (DeskJet 2320) أو
 * بعد بادئة قصيرة (LQ 350). الأرقام
 * اللي في وسط كلام التسويق (8000 صفحة)
 * مش موديلات.
 */
function printerModelNumbers(
  text: string
): string[] {
  const words = normalize(text)
    .split(" ")
    .filter(Boolean);

  const numbers: string[] = [];

  words.forEach((word, index) => {
    if (
      !/\d/.test(word) ||
      word.length < 3 ||
      word.length > 16 ||
      /^\d+x\d+$/.test(word)
    ) {
      return;
    }

    if (/[a-z]/.test(word)) {
      numbers.push(word);
      return;
    }

    if (!/^\d{3,5}$/.test(word)) return;

    const previous = words[index - 1] || "";

    if (
      PRINTER_FAMILIES.has(previous) ||
      /^[a-z]{1,3}$/.test(previous)
    ) {
      numbers.push(previous + word);
    }
  });

  return numbers;
}

/* المنتج ده هو الطابعة دي؟ */
function printerProductMatch(
  productName: string,
  printer: string
): boolean {
  const productNumbers =
    printerModelNumbers(productName);

  const printerNumbers =
    printerModelNumbers(printer);

  if (
    !productNumbers.length ||
    !printerNumbers.length
  ) {
    return false;
  }

  const productFamilies =
    printerFamilies(productName);

  const families = printerFamilies(printer);

  if (
    productFamilies.size &&
    families.size
  ) {
    const sameFamily = [
      ...productFamilies,
    ].some((family) =>
      families.has(family)
    );

    if (!sameFamily) return false;
  }

  return productNumbers.some((productNumber) =>
    printerNumbers.some((printerNumber) =>
      numbersMatch(
        productNumber,
        printerNumber
      )
    )
  );
}

/*
 * الطابعات اللي بتشتغل على الكود ده،
 * من جدول التوافق المبني على صفحات
 * الشركات المصنعة، لو بنبيعها.
 */
function printersForCode(
  products: Product[],
  code: string,
  brandKeys: string[]
): Product[] {
  const wanted: {
    brand: string;
    printer: string;
  }[] = [];

  PRINTER_COMPATIBILITY.forEach((entry) => {
    if (normalize(entry.code) !== code) {
      return;
    }

    const brand = normalize(entry.brand);

    if (
      brandKeys.length &&
      !brandKeys.includes(brand)
    ) {
      return;
    }

    entry.printers.forEach((printer) =>
      wanted.push({ brand, printer })
    );
  });

  if (!wanted.length) return [];

  return products.filter((product) => {
    const brand = normalize(
      product.brand || ""
    );

    const name = normalize(
      product.name || ""
    );

    const isPrinter =
      normalize(product.category || "") ===
        "printer" ||
      /\bprinter\b/.test(name);

    if (!isPrinter) return false;

    return wanted.some(
      (item) =>
        item.brand === brand &&
        printerProductMatch(
          product.name || "",
          item.printer
        )
    );
  });
}

/*
 * الطابعات نفسها اللي بتشتغل على
 * الخرطوشة دي، لو بنبيعها.
 */
function printerProductsFor(
  products: Product[],
  cartridges: {
    brand: string;
    code: string;
  }[]
): Product[] {
  if (!cartridges.length) return [];

  const wanted: {
    brand: string;
    printer: string;
  }[] = [];

  PRINTER_COMPATIBILITY.forEach((entry) => {
    const brand = normalize(entry.brand);
    const code = normalize(entry.code);

    const hit = cartridges.some(
      (cartridge) =>
        normalize(cartridge.brand) === brand &&
        normalize(cartridge.code) === code
    );

    if (!hit) return;

    entry.printers.forEach((printer) =>
      wanted.push({ brand, printer })
    );
  });

  if (!wanted.length) return [];

  return products.filter((product) => {
    const brand = normalize(
      product.brand || ""
    );

    const name = normalize(
      product.name || ""
    );

    const isPrinter =
      normalize(product.category || "") ===
        "printer" ||
      /\bprinter\b/.test(name);

    if (!isPrinter) return false;

    return wanted.some(
      (item) =>
        item.brand === brand &&
        printerProductMatch(
          product.name || "",
          item.printer
        )
    );
  });
}

/* نفس المنتج مايتكررش في النتيجة */
function dedupeProducts(
  products: Product[]
): Product[] {
  const seen = new Set<string>();

  return products.filter((product) => {
    const id = String(product.id);

    if (seen.has(id)) return false;

    seen.add(id);

    return true;
  });
}

/**
 * Full search: direct matches first, then the
 * products that go with them (a printer's inks and
 * toners, or an ink's printer) matched by model code.
 */
export function searchProducts(
  products: Product[],
  query: string,
  relatedLimit = 24
): Product[] {
  const tokens = queryTokens(query);

  if (!tokens.length) return [];

  const phrase = tokens.join(" ");

  /*
   * بحث بكود خرطوشة: الترتيب بيتحدد
   * بالكود نفسه، مش بأي رقم فيه.
   */
  const codeInfo = codeQuery(tokens);

  if (codeInfo) {
    const brandKeys = queryBrandKeys(
      codeInfo.brands
    );

    /*
     * الزائر كتب رقم الموديل لوحده
     * ("2365"، "105"، "4020"): الكود
     * بالظبط الأول، وبعده الخراطيش اللي
     * بتشتغل على الطابعة اللي رقمها كده
     * (من جدول التوافق)، وبعدها الطابعة
     * نفسها لو بنبيعها، وبعدها الكود
     * بحروف زيادة (105s). أي تطابق
     * بأرقام جوه رقم أطول (L11050 مع
     * "105") بيتشال.
     */
    if (
      tokens.length === 1 &&
      /^\d{3,5}$/.test(tokens[0])
    ) {
      const code = codeInfo.codes[0];

      const exact = codeExactProducts(
        products,
        code,
        brandKeys
      );

      const named = productsWithNumberInName(
        products,
        code,
        brandKeys
      );

      /*
       * لو فيه منتج كوده هو الرقم ده
       * بالظبط، أو موديل بالرقم ده،
       * التطابق التقريبي (سيرies)
       * بيتشال، عشان "1000" تجيب
       * TN 1000 مش HP 12A، و"4103"
       * تجيب طابعة 4103dw مش HP 305.
       */
      const cartridges =
        compatibilityCartridges(
          query,
          exact.length || named.length
            ? 2
            : 0
        );

      /*
       * المنتجات اللي رقمها في اسمها
       * (زي طابعة 108a و108w لما الزائر
       * يكتب "108") بتيجي قبل الخراطيش
       * اللي بتشتغل عليها، عشان صاحب
       * المحل يشوف الطابعة نفسها في أول
       * النتايج، مش بعد حبر وطابعات تانية.
       */
      const strong = dedupeProducts([
        ...exact,
        ...named,
        ...productsForCartridges(
          products,
          cartridges
        ),
        ...printerProductsFor(
          products,
          cartridges
        ),
        ...codeVariantProducts(
          products,
          code,
          brandKeys
        ),
      ]);

      if (strong.length) {
        return withModelMatches(
          products,
          strong,
          relatedLimit
        );
      }
    }

    for (const code of codeInfo.codes) {
      const exact = codeExactProducts(
        products,
        code,
        brandKeys
      );

      if (!exact.length) continue;

      const printers = printersForCode(
        products,
        code,
        brandKeys
      );

      const seen = new Set(
        [...exact, ...printers].map((product) =>
          String(product.id)
        )
      );

      /*
       * الزائر كتب موديل طابعة فيه حروف
       * ("136a"): الخراطيش اللي بتشتغل
       * عليها من جدول التوافق تيجي جنب
       * الكود اللي بالاسم، مش بدله.
       */
      const fitting = productsForCartridges(
        products,
        compatibilityCartridges(query)
      ).filter(
        (product) =>
          !seen.has(String(product.id))
      );

      const variants = codeVariantProducts(
        products,
        code,
        brandKeys
      ).filter(
        (product) =>
          !seen.has(String(product.id))
      );

      return [
        ...exact,
        ...printers,
        ...fitting,
        ...variants,
      ].slice(0, relatedLimit);
    }
  }

  const scored = products
    .map((product) => ({
      product,
      score: scoreProduct(
        product,
        tokens,
        phrase
      ),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }

      /*
       * Same score: the shorter name is the closer
       * match to a model number, so it comes first
       * (the printer before its long cartridge names).
       */
      return (
        normalize(a.product.name || "").length -
        normalize(b.product.name || "").length
      );
    });

  /*
   * لو الزائر كتب موديل طابعة بنعرفه من
   * صفحة الشركة المصنعة، خرطوشتها تيجي
   * الأول حتى لو اسم المنتج مش مكتوب فيه
   * الموديل.
   */
  const compatible = productsForCartridges(
    products,
    compatibilityCartridges(query)
  );

  if (compatible.length) {
    const compatibleIds = new Set(
      compatible.map((product) => product.id)
    );

    const rest = scored
      .map((item) => item.product)
      .filter(
        (product) => !compatibleIds.has(product.id)
      );

    return [...compatible, ...rest].slice(
      0,
      relatedLimit
    );
  }

  /*
   * Nothing matched every word. Before falling
   * back to loose word matching, try the printer
   * model itself: the visitor typed a model like
   * "HP LaserJet Pro M404dn" or "L2350DW", and the
   * cartridge that fits it may be listed with the
   * bare model code.
   */
  if (!scored.length) {
    const queryKeys = modelKeys(query);

    if (queryKeys.size) {
      const byModel = products.filter((product) => {
        const keys = productKeys(product);

        for (const queryKey of queryKeys) {
          for (const key of keys) {
            if (sameModel(queryKey, key)) {
              return true;
            }
          }
        }

        return false;
      });

      if (byModel.length) {
        return withModelMatches(
          products,
          byModel,
          relatedLimit
        );
      }
    }

    /*
     * الموديل ممكن يكون رقم لوحده بعد
     * البراند: "HP DeskJet 2720"،
     * "Canon 6030". بنقصر البحث على
     * نفس البراند وندور على الرقم.
     */
    const brands = new Set(
      products
        .map((product) =>
          normalize(product.brand || "")
        )
        .filter(Boolean)
    );

    const queryBrands = tokens.filter(
      (token) => brands.has(token)
    );

    const queryNumbers = tokens.filter(
      (token) => /^\d{2,5}$/.test(token)
    );

    if (
      queryBrands.length &&
      queryNumbers.length
    ) {
      const byBrand = products.filter(
        (product) => {
          const brand = normalize(
            product.brand || ""
          );

          if (!queryBrands.includes(brand)) {
            return false;
          }

          const text = fullText(product);

          return queryNumbers.every(
            (number) => text.includes(number)
          );
        }
      );

      if (byBrand.length) {
        return withModelMatches(
          products,
          byBrand,
          relatedLimit
        );
      }
    }

    /*
     * لو البحث فيه موديل واضح (حروف
     * وأرقام، أو براند + رقم) وملقيناش
     * حاجة، مانعرضش نتايج عامة ملهاش
     * علاقة بالموديل.
     */
    const hasModelSignal =
      modelKeys(query).size > 0 ||
      (queryBrands.length > 0 &&
        queryNumbers.length > 0);

    if (hasModelSignal) {
      return [];
    }

    return products
      .map((product) => {
        const haystack =
          productHaystack(product);

        const hits = tokens.reduce(
          (total, token) =>
            haystack.includes(token)
              ? total +
                (CATEGORY_WORDS.has(token)
                  ? 3
                  : 1)
              : total,
          0
        );

        return { product, hits };
      })
      .filter((item) => item.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .map((item) => item.product);
  }

  const matched = scored.map(
    (item) => item.product
  );

  /*
   * A specific search (it has a model code, or it
   * only found a few things) also shows the
   * products that fit what was found. A broad word
   * like "printer" stays as it is.
   */
  const hasModelCode = tokens.some(
    (token) => /\d/.test(token)
  );

  if (
    !hasModelCode &&
    matched.length > 25
  ) {
    return matched;
  }

  const codes = new Set<string>();

  matched.forEach((product) => {
    modelCodes(product.name || "").forEach(
      (code) => codes.add(code)
    );
  });

  if (!codes.size) return matched;

  const matchedIds = new Set(
    matched.map((product) => String(product.id))
  );

  const related: Product[] = [];

  for (const product of products) {
    if (related.length >= relatedLimit) {
      break;
    }

    if (matchedIds.has(String(product.id))) {
      continue;
    }

    const productCodes = modelCodes(
      product.name || ""
    );

    if (
      productCodes.some((code) =>
        codes.has(code)
      )
    ) {
      related.push(product);

      continue;
    }

    /*
     * الموديل ممكن يكون مكتوب في الوصف
     * أو المواصفات مش في الاسم (زي
     * "متوافق مع طابعة HP LaserJet M404").
     */
    const keys = productKeys(product);

    for (const key of keys) {
      let fits = false;

      for (const code of codes) {
        if (sameModel(code, key)) {
          fits = true;
          break;
        }
      }

      if (fits) {
        related.push(product);
        break;
      }
    }
  }

  return [...matched, ...related];
}
