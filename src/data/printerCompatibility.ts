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
    {
      brand: "HP",
      code: "14A",
      printers: [
        "LaserJet Enterprise M712",
        "LaserJet Enterprise M725",
      ],
      source:
        "https://www.hp.com/ie-en/products/ink-toner/product-details/5286088",
    },
    {
      brand: "HP",
      code: "17A",
      printers: [
        "LaserJet Pro M102",
        "LaserJet Pro M130",
      ],
      source:
        "https://www.hp.com/emea_africa-en/products/ink-toner/product-details/10082980",
    },
    {
      brand: "HP",
      code: "19A",
      printers: [
        "LaserJet Pro M102",
        "LaserJet Pro M130",
      ],
      source:
        "https://www.hp.com/emea_africa-en/products/ink-toner/product-details/10082990",
    },
    {
      brand: "HP",
      code: "26A",
      printers: [
        "LaserJet Pro M402",
        "LaserJet Pro M426",
      ],
      source:
        "https://www.hp.com/ie-en/products/ink-toner/product-details/8629610",
    },
    {
      brand: "HP",
      code: "30A",
      printers: [
        "LaserJet Pro M203",
        "LaserJet Pro M227",
      ],
      source:
        "https://www.hp.com/za-en/products/ink-toner/product-details/10082995",
    },
    {
      brand: "HP",
      code: "44A",
      printers: [
        "LaserJet Pro M15",
        "LaserJet Pro M28",
      ],
      source:
        "https://www.hp.com/ie-en/products/ink-toner/product-details/16146305",
    },
    {
      brand: "HP",
      code: "59A",
      printers: [
        "LaserJet Enterprise M406",
        "LaserJet Enterprise M430",
        "LaserJet Pro M304",
        "LaserJet Pro M404",
        "LaserJet Pro M428",
      ],
      source:
        "https://www.hp.com/emea_middle_east-en/products/ink-toner/product-details/21869338",
    },
    {
      brand: "HP",
      code: "81A",
      printers: [
        "LaserJet Enterprise M604",
        "LaserJet Enterprise M605",
        "LaserJet Enterprise M606",
        "LaserJet Enterprise M630",
        "LaserJet Enterprise M632",
        "OfficeJet Pro 8730",
      ],
      source:
        "https://www.hp.com/ie-en/products/ink-toner/product-details/5773528",
    },
    {
      brand: "HP",
      code: "147A",
      printers: [
        "LaserJet Enterprise Flow M636",
        "LaserJet Enterprise M611",
        "LaserJet Enterprise M612",
        "LaserJet Enterprise M635",
        "LaserJet Enterprise M636",
      ],
      source:
        "https://www.hp.com/za-en/products/ink-toner/product-details/33312466",
    },
    {
      brand: "HP",
      code: "335A",
      printers: [
        "LaserJet M42625",
        "LaserJet M438",
        "LaserJet M442",
      ],
      source:
        "https://www.hp.com/sa-en/products/ink-toner/product-details/32235807",
    },
    {
      brand: "HP",
      code: "107A",
      printers: [
        "Laser 107",
        "Laser 108",
        "Laser 135",
        "Laser 136",
        "Laser 137",
        "Laser 139",
      ],
      source:
        "https://www.hp.com/ph-en/products/ink-toner/product-details/25101529",
    },
    {
      brand: "HP",
      code: "136A",
      printers: [
        "LaserJet M211",
        "LaserJet M234",
        "LaserJet M236",
      ],
      source:
        "https://www.hp.com/emea_middle_east-en/products/ink-toner/product-details/34914171",
    },
  ];
