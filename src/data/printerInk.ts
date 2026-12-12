/*
 * =========================
 * PRINTER -> SUPPLY
 * =========================
 *
 * كل طابعة بنبيعها: الحبر أو
 * الخرطوشة اللي بتشتغل عليها،
 * والمنتجات بتاعتنا اللي بنبيعها
 * بالكود ده.
 *
 * المصدر: صفحة الشركة المصنعة
 * لكل موديل، مش تخمين.
 */

export type PrinterSupply = {
  /* الكود زي ما الشركة بتكتبه */
  code: string;

  /* تونر ولا حبر ولا شريط */
  kind: "toner" | "ink" | "ribbon";

  /* منتجاتنا اللي بالكود ده */
  productIds: string[];
};

export type PrinterInk = {
  /* id الطابعة على الموقع */
  printerId: string;

  supplies: PrinterSupply[];

  /* صفحة الشركة المصنعة */
  source: string;

  /* ملاحظة للمستخدم لو الحالة مش واضحة */
  note?: string;
};

const HP_110A =
  "https://www.hp.com/ph-en/products/ink-toner/product-details/26625540";

const HP_150A =
  "https://www.hp.com/emea_africa-en/products/ink-toner/product-details/35832657";

const HP_151A =
  "https://www.hp.com/za-en/products/ink-toner/product-details/2100584417";

const HP_106A =
  "https://www.hp.com/za-en/products/ink-toner/product-details/25101524";

const HP_SMART_TANK =
  "https://www.hp.com/my-en/shop/hp-smart-tank-520-all-in-one-printer-1f3w2a.html";

const CANON_725 =
  "https://www.canon.co.uk/store/toner-cartridge-725/";

const CANON_GI490 =
  "https://en.canon-me.com/store/ae/pixma-g-3410-cartridges/";

const EPSON_103 =
  "https://asm.epson.eu/en_EU/products/ink-and-paper/ink-consumables/103-ecotank-black-ink-bottle/p/22804";

const EPSON_108 =
  "https://download4.epson.biz/sec_pubs/l18050_series/useg/en/GUID-385307FA-5BFA-4D32-947A-17A54FA0D624.htm";

const EPSON_101 =
  "https://www.epson.eu/en_EU/products/ink-and-paper/ink-consumables/101-ecotank-black-ink-bottle/p/22680";

const EPSON_RIBBON =
  "https://www.epson.eu/en_EU/products/ink-and-paper/ink-ribbons/sidm-black-ribbon-cartridge-for-lq-350-300-+-+ii-(c13s015633)/p/12060";

/* المنتجات بتاعتنا */
const OUR_110A = ["BCl2be19kFiJ98HxjML9"];

const OUR_106A = ["yVvY1hzTKv6rVHS7UNYg"];

const OUR_150A = [
  "JFXh3CZAsVFxtQsn5ZZ1",
  "Ozb92A5q5wQmkWq1QuWO",
];

const OUR_151A = [
  "xdmrM881vencsVhSUIgZ",
  "RuimlERu5NZ6v2RoQfGj",
];

const OUR_725 = ["OQ9hbiTZ4uXBurvZ8S3X"];

const OUR_GI490 = ["LOd2wzegqNzlBwPAQjr5"];

const OUR_GT = [
  "2eTGBjBPqfGDou2YguhK",
  "K2pQ01ngIJv1LUkKVXUy",
];

const OUR_103 = [
  "3zCbqRcw4j2rDxaUcFEA",
  "iYf5Opnlw5yLdcRJVtvq",
];

const OUR_108 = ["3gO5dmg6NNlYng3xCmBR"];

const OUR_101 = [
  "teMJg7KFpRzCCAKF8CZs",
  "ktuL2WhLiTKcIhdYtDDF",
];

const OUR_RIBBON = ["9vgqCpkInROPggOiRFLM"];

export const PRINTER_INK: PrinterInk[] = [
  /* HP Laser 107 / 108 / 135 / 136 */
  {
    printerId: "GLFbEVj1FbaD7WxCrJSR", /* Laser MFP 136A */
    supplies: [
      { code: "110A", kind: "toner", productIds: OUR_110A },
    ],
    source: HP_110A,
  },
  {
    printerId: "7MZzgoMdMD3FvhrVSF4U", /* Laser MFP 136w */
    supplies: [
      { code: "110A", kind: "toner", productIds: OUR_110A },
    ],
    source: HP_110A,
  },
  {
    printerId: "Fg26JJOkacFh4TKLM3lz", /* HP 108a */
    supplies: [
      { code: "110A", kind: "toner", productIds: OUR_110A },
    ],
    source: HP_110A,
  },
  {
    printerId: "T637aLrV166IMPOf9SHf", /* HP 108W */
    supplies: [
      { code: "110A", kind: "toner", productIds: OUR_110A },
    ],
    source: HP_110A,
  },
  {
    printerId: "JVKmtxHIk4zPbIeGy3Su", /* PRINTER 135A */
    supplies: [
      { code: "106A", kind: "toner", productIds: OUR_106A },
    ],
    source: HP_106A,
    note:
      "HP بتذكر عيلة 135 في صفحة 107A كمان، وده اللي محتاج تأكيد من المحل.",
  },

  /* HP LaserJet M111 / M141 */
  {
    printerId: "jHV5cPKQaa82F6I9N2ky", /* M111A */
    supplies: [
      { code: "150A", kind: "toner", productIds: OUR_150A },
    ],
    source: HP_150A,
  },
  {
    printerId: "XptoLZKLKr40MoIb7a7N", /* M111w */
    supplies: [
      { code: "150A", kind: "toner", productIds: OUR_150A },
    ],
    source: HP_150A,
  },
  {
    printerId: "kH8fv3nj3ToItv2lX5lS", /* M141a */
    supplies: [
      { code: "150A", kind: "toner", productIds: OUR_150A },
    ],
    source: HP_150A,
  },
  {
    printerId: "jerUW7HrGKOxtpU3NJ4k", /* M141W */
    supplies: [
      { code: "150A", kind: "toner", productIds: OUR_150A },
    ],
    source: HP_150A,
  },

  /* HP LaserJet Pro 4003 / 4103 */
  {
    printerId: "sNnrCttJbR4I4H1qwlMS", /* 4003dw */
    supplies: [
      { code: "151A", kind: "toner", productIds: OUR_151A },
    ],
    source: HP_151A,
  },
  {
    printerId: "BAfgKhsIDPLs8O3AmBxy", /* 4103dw */
    supplies: [
      { code: "151A", kind: "toner", productIds: OUR_151A },
    ],
    source: HP_151A,
  },
  {
    printerId: "ynBKUT0dmDKZSeYTYAR2", /* 4103fdw */
    supplies: [
      { code: "151A", kind: "toner", productIds: OUR_151A },
    ],
    source: HP_151A,
  },

  /* HP Smart Tank 520 */
  {
    printerId: "O1JfQQsLNAGkPhPimQWU",
    supplies: [
      { code: "GT53", kind: "ink", productIds: OUR_GT },
      { code: "GT52", kind: "ink", productIds: OUR_GT },
    ],
    source: HP_SMART_TANK,
  },

  /* Canon */
  {
    printerId: "PNcIx9lC2hjQQT5GRndP", /* LBP6030B */
    supplies: [
      { code: "725", kind: "toner", productIds: OUR_725 },
    ],
    source: CANON_725,
  },
  {
    printerId: "goq8T0AmrsuOnoi2zX5y", /* MF3010 */
    supplies: [
      { code: "725", kind: "toner", productIds: OUR_725 },
    ],
    source: CANON_725,
  },
  {
    printerId: "w0CZqGjcgD88VA97X0Uu", /* PIXMA G3410 */
    supplies: [
      { code: "GI-490", kind: "ink", productIds: OUR_GI490 },
    ],
    source: CANON_GI490,
  },

  /* Epson */
  {
    printerId: "DP0YPCTc3twFfKOuBmBb", /* LQ 350 */
    supplies: [
      {
        code: "S015633",
        kind: "ribbon",
        productIds: OUR_RIBBON,
      },
    ],
    source: EPSON_RIBBON,
  },
  {
    printerId: "2E3Ia2uiI9853ySQ81cD", /* L8050 */
    supplies: [
      { code: "108", kind: "ink", productIds: OUR_108 },
    ],
    source: EPSON_108,
  },
  {
    printerId: "kFNnV8FAEu5GoL0wyjLr", /* L18050 */
    supplies: [
      { code: "108", kind: "ink", productIds: OUR_108 },
    ],
    source: EPSON_108,
  },
  {
    printerId: "O2HR0nThmX28xShsBGre", /* L11050 */
    supplies: [
      { code: "103", kind: "ink", productIds: OUR_103 },
    ],
    source: EPSON_103,
  },
  {
    printerId: "l0ciPvKQ937TFyf4pGwn", /* L3210 */
    supplies: [
      { code: "103", kind: "ink", productIds: OUR_103 },
    ],
    source: EPSON_103,
  },
  {
    printerId: "lociqES1g5CS2bUt4rJi", /* L3250 */
    supplies: [
      { code: "103", kind: "ink", productIds: OUR_103 },
    ],
    source: EPSON_103,
  },
  {
    printerId: "ghnCY1aSQA0sz3dColvW", /* L3350 */
    supplies: [
      { code: "103", kind: "ink", productIds: OUR_103 },
    ],
    source: EPSON_103,
  },
  {
    printerId: "lgm3m74fVJAcFdDTs19Y", /* L14150 */
    supplies: [
      { code: "101", kind: "ink", productIds: OUR_101 },
    ],
    source: EPSON_101,
  },
];

export function inkForPrinter(
  printerId: string
): PrinterInk | undefined {
  return PRINTER_INK.find(
    (row) => row.printerId === printerId
  );
}
