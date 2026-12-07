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
        "LaserJet E52645",
        "LaserJet Enterprise M507dn",
        "LaserJet Enterprise M507n",
        "LaserJet Enterprise M507x",
        "LaserJet Enterprise MFP M528dn",
        "LaserJet Enterprise MFP M528f",
        "LaserJet Enterprise Flow MFP M528c",
        "LaserJet Enterprise Flow MFP M528z",
      ],
      source:
        "https://www.hp.com/sa-en/products/ink-toner/product-details/21972763",
    },

    {
      brand: "HP",
      code: "85A",
      printers: [
        "LaserJet Pro P1109",
        "LaserJet Pro P1102w",
        "LaserJet Pro M1212nf",
        "LaserJet Pro M1217nfw",
      ],
      source:
        "https://www.hp.com/za-en/products/ink-toner/product-details/4080236",
    },

    {
      brand: "HP",
      code: "410A",
      printers: [
        "Color LaserJet Pro M377",
        "Color LaserJet Pro M452dn",
        "Color LaserJet Pro M452dw",
        "Color LaserJet Pro M452nw",
        "Color LaserJet Pro MFP M477fdn",
        "Color LaserJet Pro MFP M477fdw",
        "Color LaserJet Pro MFP M477fnw",
      ],
      source:
        "https://www.hp.com/sa-en/products/ink-toner/product-details/8610926",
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
        "L3110",
        "L3150",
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
        "L3350",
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
      code: "110A",
      printers: [
        "Laser 107",
        "Laser 108",
        "Laser 135",
        "Laser 136",
        "Laser 137",
        "Laser 139",
      ],
      source:
        "https://www.hp.com/ph-en/products/ink-toner/product-details/26625540",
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

    {
      brand: "HP",
      code: "47",
      printers: [
        "DeskJet Ink Advantage 4975",
        "DeskJet Ink Advantage 4976",
        "DeskJet Ultra Ink Advantage 4800",
        "DeskJet Ultra Ink Advantage 4925",
        "DeskJet Ultra Ink Advantage 4926",
        "DeskJet Ultra Ink Advantage 4927",
        "DeskJet Ultra Ink Advantage 4928",
        "DeskJet Ultra Ink Advantage 4929",
        "DeskJet Ultra Ink Advantage 4977",
        "DeskJet Ultra Ink Advantage 4978",
      ],
      source:
        "https://www.hp.com/ph-en/products/ink-toner/product-details/2100944831",
    },
    {
      brand: "HP",
      code: "651",
      printers: [
        "OfficeJet 202",
      ],
      source:
        "https://www.hp.com/emea_middle_east-en/products/ink-toner/product-details/7919039",
    },
    {
      brand: "HP",
      code: "652",
      printers: [
        "DeskJet Ink Advantage 3775",
        "DeskJet Ink Advantage 3788",
        "DeskJet Ink Advantage 3789",
        "DeskJet Ink Advantage 3790",
        "DeskJet Ink Advantage 3835",
        "DeskJet Ink Advantage 4535",
        "DeskJet Ink Advantage 5075",
      ],
      source:
        "https://www.hp.com/emea_middle_east-en/products/ink-toner/product-details/7651802",
    },
    {
      brand: "HP",
      code: "912",
      printers: [
        "OfficeJet 8010e",
        "OfficeJet 8012",
        "OfficeJet 8013",
        "OfficeJet 8014",
        "OfficeJet 8015",
        "OfficeJet Pro 8020e",
        "OfficeJet Pro 8022",
        "OfficeJet Pro 8023",
        "OfficeJet Pro 8024",
        "OfficeJet Pro 8025",
      ],
      source:
        "https://www.hp.com/ie-en/products/ink-toner/product-details/22665849",
    },
    {
      brand: "HP",
      code: "953",
      printers: [
        "OfficeJet Pro 7720",
        "OfficeJet Pro 7730",
        "OfficeJet Pro 7740",
        "OfficeJet Pro 8210",
        "OfficeJet Pro 8720",
        "OfficeJet Pro 8730",
      ],
      source:
        "https://www.hp.com/emea_middle_east-en/products/ink-toner/product-details/9764168",
    },
    {
      brand: "HP",
      code: "963",
      printers: [
        "OfficeJet Pro 9010",
        "OfficeJet Pro 9012",
        "OfficeJet Pro 9014",
        "OfficeJet Pro 9015",
        "OfficeJet Pro 9015e",
        "OfficeJet Pro 9016",
        "OfficeJet Pro 9019",
        "OfficeJet Pro 9020",
        "OfficeJet Pro 9022",
        "OfficeJet Pro 9025",
        "OfficeJet Pro 9025e",
      ],
      source:
        "https://www.hp.com/ie-en/products/ink-toner/product-details/22665836",
    },
    {
      brand: "HP",
      code: "973",
      printers: [
        "PageWide P55250",
        "PageWide Pro 452",
        "PageWide Pro 477",
      ],
      source:
        "https://www.hp.com/emea_middle_east-en/products/ink-toner/product-details/7843832",
    },
    {
      brand: "HP",
      code: "117A",
      printers: [
        "Laser 150",
        "Laser 178",
        "Laser 179",
      ],
      source:
        "https://www.hp.com/ie-en/products/ink-toner/product-details/25101546",
    },
    {
      brand: "HP",
      code: "201A",
      printers: [
        "Color LaserJet Pro M252",
        "Color LaserJet Pro M274",
        "Color LaserJet Pro MFP M277",
      ],
      source:
        "https://h10032.www1.hp.com/ctg/Manual/c04474163.pdf",
    },
    {
      brand: "HP",
      code: "203A",
      printers: [
        "LaserJet Pro M254",
        "LaserJet Pro M280",
        "LaserJet Pro M281",
      ],
      source:
        "https://www.hp.com/ie-en/products/ink-toner/product-details/12780066",
    },
    {
      brand: "HP",
      code: "205A",
      printers: [
        "LaserJet Pro M180",
        "LaserJet Pro M181",
      ],
      source:
        "https://www.hp.com/emea_middle_east-en/products/ink-toner/product-details/12780092",
    },
    {
      brand: "HP",
      code: "207A",
      printers: [
        "LaserJet Pro M255",
        "LaserJet Pro M282",
        "LaserJet Pro M283",
      ],
      source:
        "https://www.hp.com/emea_africa-en/products/ink-toner/product-details/30356171",
    },
    {
      brand: "HP",
      code: "212A",
      printers: [
        "LaserJet Enterprise M554",
        "LaserJet Enterprise M555",
        "LaserJet Enterprise M578",
      ],
      source:
        "https://www.hp.com/emea_middle_east-en/products/ink-toner/product-details/33312562",
    },
    {
      brand: "HP",
      code: "415A",
      printers: [
        "LaserJet Enterprise M455",
        "LaserJet Enterprise M480",
        "LaserJet Pro M479",
      ],
      source:
        "https://www.hp.com/ie-en/products/ink-toner/product-details/21959592",
    },
    {
      brand: "EPSON",
      code: "101",
      printers: [
        "L14150",
        "L4260",
        "L4266",
        "L4360",
        "L4366",
        "L6260",
        "L6270",
        "L6276",
        "L6290",
        "L6360",
        "L6370",
        "L6376",
        "L6390",
        "L4150",
        "L4160",
        "L6160",
        "L6170",
        "L6190",
      ],
      source:
        "https://www.epson.eu/en_EU/products/ink-and-paper/ink-consumables/101-ecotank-black-ink-bottle/p/22054",
    },
    {
      brand: "EPSON",
      code: "108",
      printers: [
        "L18050",
        "L8050",
      ],
      source:
        "https://www.epson.eu/en_EU/products/ink-and-paper/ink-consumables/108-ecotank-black-ink-bottle/p/37265",
    },
    {
      brand: "EPSON",
      code: "112",
      printers: [
        "L11160",
        "L15150",
        "L15160",
        "L15180",
        "L6460",
        "L6490",
        "L6550",
        "L6570",
        "L6580",
        "M15140",
        "M15180",
        "L6499",
      ],
      source:
        "https://www.epson.eu/en_EU/products/ink-and-paper/ink-consumables/112-ecotank-pigment-black-ink-bottle/p/29005",
    },
    {
      brand: "EPSON",
      code: "664",
      printers: [
        "ET-14000",
        "ET-2500",
        "ET-2550",
        "ET-2600",
        "ET-2650",
        "ET-4500",
        "L355",
        "L555",
        "L300",
      ],
      source:
        "https://www.epson.eu/en_EU/products/ink-and-paper/ink-consumables/664-ecotank-black-ink-bottle/p/13900",
    },
    {
      brand: "EPSON",
      code: "T673",
      printers: [
        "L1800",
        "L800",
        "L805",
        "L810",
        "L850",
      ],
      source:
        "https://www.epson.eu/en_EU/products/ink-and-paper/ink-consumables/t673-series-%28673-6-colour-ink-bottles-inks%29/p/19618",
    },
    {
      brand: "EPSON",
      code: "T6641",
      printers: [
        "L100",
        "L110",
        "L120",
        "L1300",
        "L200",
        "L210",
        "L220",
        "L300",
        "L3050",
        "L3060",
        "L3070",
        "L310",
        "L355",
        "L365",
        "L382",
        "L386",
        "L455",
        "L486",
        "L550",
        "L565",
      ],
      source:
        "https://www.epson.eu/en_EU/products/ink-and-paper/ink-consumables/t6641-black-ink-bottle-70ml/p/11421",
    },
    {
      brand: "CANON",
      code: "445",
      printers: [
        "PIXMA TS3140",
        "PIXMA TS3640",
        "PIXMA TS3440",
        "PIXMA TS304",
        "PIXMA TS204",
        "PIXMA MG2540",
      ],
      source:
        "https://www.canon-europe.com/printers/pixma-ts3640/specifications/",
    },
    {
      brand: "CANON",
      code: "446",
      printers: [
        "PIXMA TS3140",
        "PIXMA TS3640",
        "PIXMA TS3440",
        "PIXMA TS304",
        "PIXMA TS204",
        "PIXMA MG2540",
      ],
      source:
        "https://www.canon-europe.com/printers/pixma-ts3640/specifications/",
    },
    {
      brand: "CANON",
      code: "42",
      printers: [
        "imageRUNNER 2206",
        "imageRUNNER 2224N",
      ],
      source:
        "https://www.canon-europe.com/business/products/office-printers/multifunction/black-and-white/imagerunner-2206/specifications/",
    },
    {
      brand: "HP",
      code: "12A",
      printers: [
        "LaserJet 1012",
        "LaserJet 1018",
        "LaserJet 1020",
        "LaserJet 1022",
        "LaserJet 1022n",
        "LaserJet 1022nw",
        "LaserJet 3015",
        "LaserJet 3020",
        "LaserJet 3030",
        "LaserJet 3050",
        "LaserJet 3052",
        "LaserJet 3055",
        "LaserJet M1319f",
      ],
      source:
        "https://www.hp.com/us-en/shop/pdp/hp-12a-black-original-laserjet-toner-cartridge",
    },
    {
      brand: "HP",
      code: "35A",
      printers: [
        "LaserJet P1005",
        "LaserJet P1006",
      ],
      source:
        "https://www.hp.com/us-en/shop/pdp/hp-35a-black-original-laserjet-toner-cartridge-cb435a",
    },
    {
      brand: "HP",
      code: "49X",
      printers: [
        "LaserJet 1320",
        "LaserJet 1320n",
        "LaserJet 1320nw",
        "LaserJet 1320tn",
        "LaserJet 3390",
      ],
      source:
        "https://www.hp.com/us-en/shop/pdp/hp-49x-high-yield-black-original-laserjet-toner-cartridge-q5949x",
    },
    {
      brand: "HP",
      code: "53A",
      printers: [
        "LaserJet P2015",
        "LaserJet P2015d",
        "LaserJet P2015dn",
        "LaserJet P2015x",
        "LaserJet M2727nf",
      ],
      source:
        "https://www.hp.com/us-en/shop/pdp/hp-laserjet-53a-black-toner-cartridge-q7553a-q7553a",
    },
    {
      brand: "HP",
      code: "80X",
      printers: [
        "LaserJet Pro 400 M401n",
        "LaserJet Pro 400 M401dn",
        "LaserJet Pro 400 M401dw",
        "LaserJet Pro 400 M401dne",
        "LaserJet Pro 400 MFP M425dn",
      ],
      source:
        "https://www.hp.com/us-en/shop/pdp/hp-80x-high-yield-black-original-laserjet-toner-cartridge-cf280x",
    },
    {
      brand: "HP",
      code: "83A",
      printers: [
        "LaserJet Pro MFP M127fn",
        "LaserJet Pro MFP M127fw",
        "LaserJet Pro M201dw",
        "LaserJet Pro MFP M225dn",
        "LaserJet Pro MFP M225dw",
      ],
      source:
        "https://www.hp.com/us-en/shop/pdp/hp-83a-black-original-laserjet-toner-cartridge-cf283a",
    },
    {
      brand: "HP",
      code: "87A",
      printers: [
        "LaserJet E52545",
        "LaserJet M506",
        "LaserJet M527",
        "LaserJet Enterprise M506",
        "LaserJet Enterprise M527",
        "LaserJet Flow E52545",
        "LaserJet Pro M501",
      ],
      source:
        "https://www.hp.com/emea_middle_east-en/products/ink-toner/product-details/7681549",
    },
    {
      brand: "HP",
      code: "05A",
      printers: [
        "LaserJet P2035",
        "LaserJet P2035n",
        "LaserJet P2055d",
        "LaserJet P2055dn",
        "LaserJet P2055x",
      ],
      source:
        "https://www.hp.com/us-en/shop/pdp/hp-05a-black-original-laserjet-toner-cartridge-ce505a",
    },
      {
      brand: "BROTHER",
      code: "3607",
      printers: [
        "DCP-L5510DN",
        "DCP-L5510DW",
        "HL-L5210DN",
        "HL-L5210DW",
        "HL-L6210DW",
        "HL-L6410DN",
        "MFC-L5710DW",
        "MFC-L6710DW",
        "MFC-L6910DN",
      ],
      source:
        "https://www.brother.ae/en/supplies/supplies-detail/tn3607",
    },
    {
      brand: "BROTHER",
      code: "3437",
      printers: [
        "DCP-L5500D",
        "HL-L5000D",
        "HL-L5200DW",
        "HL-L6200DW",
        "HL-L6400DW",
        "MFC-L5755DW",
        "MFC-L5900DW",
        "MFC-L6900DW",
      ],
      source:
        "https://www.brother.ae/en/supplies/supplies-detail/tn3437",
    },
    {
      brand: "BROTHER",
      code: "3417",
      printers: [
        "DCP-L5500D",
        "HL-L5000D",
        "HL-L5200DW",
        "HL-L6200DW",
        "HL-L6400DW",
        "MFC-L5755DW",
        "MFC-L5900DW",
        "MFC-L6900DW",
      ],
      source:
        "https://www.brother.ae/en/supplies/supplies-detail/tn3417",
    },
    {
      brand: "BROTHER",
      code: "2455",
      printers: [
        "DCP-L2535D",
        "DCP-L2550DW",
        "HL-L2335D",
        "HL-L2370DN",
        "HL-L2375DW",
        "MFC-L2715DW",
        "MFC-L2750DW",
      ],
      source:
        "https://www.brother.ae/en/supplies/supplies-detail/tn2455",
    },
    {
      brand: "BROTHER",
      code: "2405",
      printers: [
        "DCP-L2535D",
        "DCP-L2550DW",
        "HL-L2335D",
        "HL-L2370DN",
        "HL-L2375DW",
        "MFC-L2715DW",
        "MFC-L2750DW",
      ],
      source:
        "https://www.brother.ae/en/supplies/supplies-detail/tn2405",
    },
    {
      brand: "BROTHER",
      code: "2305",
      printers: [
        "DCP-L2540DW",
        "HL-L2320D",
        "HL-L2365DW",
        "MFC-L2700D",
        "MFC-L2700DW",
        "MFC-L2740DW",
      ],
      source:
        "https://www.brother.ae/en/supplies/supplies-detail/tn2305",
    },
    {
      brand: "BROTHER",
      code: "3405",
      printers: [
        "DCP-L5500D",
        "HL-L5000D",
        "HL-L5200DW",
        "HL-L6200DW",
        "HL-L6400DW",
        "MFC-L5755DW",
        "MFC-L5900DW",
        "MFC-L6900DW",
      ],
      source:
        "https://www.brother.ae/en/supplies/supplies-detail/dr3405",
    },
    {
      brand: "BROTHER",
      code: "2260",
      printers: [
        "MFC-7470D",
      ],
      source:
        "https://www.brother.ae/en/supplies/supplies-detail/tn2260",
    },
    {
      brand: "BROTHER",
      code: "D60BK",
      printers: [
        "DCP-T220",
        "DCP-T420W",
        "DCP-T520W",
        "DCP-T720DW",
        "DCP-T820DW",
        "HL-T4000DW",
        "MFC-T4500DW",
        "MFC-T920DW",
      ],
      source:
        "https://www.brother.ae/en/supplies/supplies-detail/btd60bk",
    },
    {
      brand: "SAMSUNG",
      code: "101S",
      printers: [
        "ML-2165W",
        "SCX-3405",
        "SCX-3405FW",
        "SCX-3405W",
        "SF-760P",
      ],
      source:
        "https://support.hp.com/us-en/document/c05868396",
    },
    {
      brand: "SAMSUNG",
      code: "104S",
      printers: [
        "ML-1665",
        "ML-1865",
        "ML-1865W",
        "SCX-3205W",
      ],
      source:
        "https://support.hp.com/us-en/document/c05868396",
    },
    {
      brand: "SAMSUNG",
      code: "105S",
      printers: [
        "ML-1910",
        "ML-1915",
        "ML-2525",
        "ML-2525W",
        "ML-2540",
        "ML-2540R",
        "ML-2545",
        "ML-2547",
        "ML-2580N",
        "SCX-4600",
        "SCX-4600L",
        "SCX-4623F",
        "SCX-4623FH",
        "SCX-4623FL",
        "SCX-4623FN",
        "SCX-4623FW",
        "SF-650",
        "SF-650P",
      ],
      source:
        "https://support.hp.com/us-en/document/c05868396",
    },
    {
      brand: "SAMSUNG",
      code: "108S",
      printers: [
        "ML-1640",
        "ML-2240",
      ],
      source:
        "https://support.hp.com/us-en/document/c05868396",
    },
    {
      brand: "SAMSUNG",
      code: "119S",
      printers: [
        "SCX-4521FG",
      ],
      source:
        "https://support.hp.com/us-en/document/c05868396",
    },
    {
      brand: "SAMSUNG",
      code: "111S",
      printers: [
        "SL-M2020",
        "SL-M2026",
        "SL-M2070",
        "SL-M2071",
      ],
      source:
        "https://support.hp.com/us-en/document/c05610239",
    },
    {
      brand: "SAMSUNG",
      code: "203S",
      printers: [
        "M3320ND",
        "M3820ND",
        "M3820DW",
        "M4020ND",
      ],
      source:
        "https://support.hp.com/us-en/document/c05616138",
    },
    {
      brand: "SAMSUNG",
      code: "D203L",
      printers: [
        "M3320ND",
        "M3820ND",
        "M3820DW",
        "M4020ND",
      ],
      source:
        "https://support.hp.com/us-en/document/c05616138",
    },
    {
      brand: "SAMSUNG",
      code: "203U",
      printers: [
        "M3320ND",
        "M3820ND",
        "M3820DW",
        "M4020ND",
      ],
      source:
        "https://support.hp.com/us-en/document/c05616138",
    },
      {
      brand: "BROTHER",
      code: "1000",
      printers: [
        "HL-1110",
        "DCP-1510",
        "MFC-1810",
      ],
      source:
        "https://support.brother.com/g/b/colist.aspx?c=as_ot&cao=tn&lang=en&pfs=1&prod=hl1110_us_eu_as",
    },
  ];
