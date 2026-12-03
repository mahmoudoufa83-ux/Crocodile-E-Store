/*
 * =========================
 * PRINTER ↔ CARTRIDGE
 * =========================
 *
 * كل طابعة هنا متأكدة من صفحة
 * الشركة المصنعة نفسها للمنتج
 * (HP أو Epson)، مش تخمين.
 *
 * الهدف: الزائر يكتب موديل الطابعة
 * اللي عنده، حتى لو مش بنبيعها،
 * فنعرضله الحبر أو التونر اللي
 * يشتغل عليها.
 *
 * القاعدة: مفيش موديل بيتضاف هنا
 * غير لما يكون مكتوب على صفحة
 * الشركة المصنعة للمنتج نفسه.
 */

export type PrinterCompatibility = {
  /* البراند زي ما هو مكتوب في المنتجات */
  brand: string;

  /* كود الخرطوشة زي ما هو في اسم المنتج */
  code: string;

  /* الطابعات المتوافقة، بالنص الرسمي */
  printers: string[];

  /* صفحة الشركة المصنعة اللي اتأكدنا منها */
  source: string;
};

export const PRINTER_COMPATIBILITY: PrinterCompatibility[] =
  [
    {
      brand: "HP",
      code: "305",
      printers: [
        "DeskJet 2300",
        "DeskJet 2700",
        "DeskJet 2700e",
        "DeskJet 2730",
        "DeskJet 2810e",
        "DeskJet 2820e",
        "DeskJet 2821e",
        "DeskJet 2822e",
        "DeskJet 2823e",
        "DeskJet 2825e",
        "DeskJet 2827e",
        "DeskJet 2842e",
        "DeskJet 4100",
        "DeskJet 4100e",
        "DeskJet 4134",
        "DeskJet 4210e",
        "DeskJet 4220e",
        "DeskJet 4222e",
        "DeskJet 4227e",
        "DeskJet 4230",
        "Envy 6000e",
        "Envy 6010",
        "Envy 6020",
        "Envy 6022",
        "Envy 6030",
        "Envy 6032",
        "Envy 6400e",
        "Envy 6420",
        "Envy 6420e",
        "Envy 6422",
        "Envy 6430",
        "Envy 6432",
      ],
      source:
        "https://www.hp.com/ie-en/products/ink-toner/product-details/29270263",
    },

    {
      brand: "HP",
      code: "89A",
      printers: [
        "LaserJet Enterprise M507dn",
        "LaserJet Enterprise M507n",
        "LaserJet Enterprise M507x",
        "LaserJet Enterprise MFP M528dn",
        "LaserJet Enterprise MFP M528f",
        "LaserJet Enterprise Flow MFP M528c",
        "LaserJet Enterprise Flow MFP M528z",
      ],
      source:
        "https://www.hp.com/us-en/shop/pdp/hp-89a-black-original-laserjet-toner-cartridge",
    },

    {
      brand: "HP",
      code: "85A",
      printers: [
        "LaserJet Pro P1102w",
        "LaserJet Pro M1212nf",
        "LaserJet Pro M1217nfw",
      ],
      source:
        "https://www.hp.com/us-en/shop/pdp/hp-laserjet-85a-black-toner-cartridge-ce285a-ce285a",
    },

    {
      brand: "HP",
      code: "410A",
      printers: [
        "Color LaserJet Pro M452dn",
        "Color LaserJet Pro M452dw",
        "Color LaserJet Pro M452nw",
        "Color LaserJet Pro MFP M477fdn",
        "Color LaserJet Pro MFP M477fdw",
        "Color LaserJet Pro MFP M477fnw",
      ],
      source:
        "https://www.hp.com/us-en/shop/pdp/hp-410a-black-original-laserjet-toner-cartridge",
    },

    {
      brand: "HP",
      code: "206A",
      printers: [
        "Color LaserJet Pro M255dw",
        "Color LaserJet Pro MFP M283fdw",
      ],
      source:
        "https://www.hp.com/us-en/shop/pdp/hp-206a-black-original-laserjet-toner-cartridge",
    },

    {
      brand: "EPSON",
      code: "103",
      printers: [
        "L11050",
        "L1210",
        "L1230",
        "L1250",
        "L1270",
        "L1350",
        "L3210",
        "L3211",
        "L3230",
        "L3250",
        "L3251",
        "L3256",
        "L3260",
      ],
      source:
        "https://www.epson.eu/en_EU/products/ink-and-paper/ink-consumables/103-ecotank-black-ink-bottle/p/22804",
    },
  ];
