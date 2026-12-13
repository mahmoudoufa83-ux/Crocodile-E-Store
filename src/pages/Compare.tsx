/*
 * =========================
 * PRINTER COMPARISON
 * =========================
 *
 * مقارنة بين طابعتين من اللي
 * بنبيعهم: السعر والنوع والسرعة
 * والورق والواجهات والحبر وسعره
 * عندنا.
 *
 * الصفحة بتتقري من اللينك
 * (/compare?a=...&b=...) عشان
 * تبقى قابلة للمشاركة.
 */

import "../styles/ProductPage.css";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import { useProducts } from "../context/ProductContext";

import { inkForPrinter } from "../data/printerInk";

import {
  saveComparePick,
  clearComparePick,
} from "../utils/comparePick";

import type { Product } from "../types/Product";

/* بنجيب قيمة سطر المواصفات بالاسم */
function specValue(
  product: Product | undefined,
  labels: string[]
): string {
  if (!product) return "";

  const specs = product.specs || [];

  for (const line of specs) {
    const clean = String(line)
      .replace(/^\|\s*/, "")
      .trim();

    for (const label of labels) {
      if (clean.startsWith(label)) {
        return clean
          .slice(label.length)
          .replace(/^[:\s]+/, "")
          .trim();
      }
    }
  }

  return "";
}

function money(value: number): string {
  return value.toLocaleString("en-US");
}

/* سرعة مختصرة تنفع على الموبايل */
function compactSpeed(line: string): string {
  if (!line) return "";

  if (/حرف\/ثانية/.test(line)) {
    const chars = line.match(/(\d+)\s*حرف\/ثانية/);

    return chars ? `${chars[1]} حرف/ث` : line;
  }

  const photos = [
    ...line.matchAll(/(\d+(?:\.\d+)?)\s*صورة\s*\/\s*دقيقة/g),
  ].map((match) => match[1]);

  if (photos.length) {
    return photos.length >= 2
      ? `${photos[0]} أسود / ${photos[1]} ألوان صورة/د`
      : `${photos[0]} صورة/د`;
  }

  const pages = [
    ...line.matchAll(/(\d+)\s*صفحة\s*\/\s*دقيقة/g),
  ].map((match) => match[1]);

  if (!pages.length) return line;

  const colour = /ألوان/.test(line);

  const a4 = /A4|Letter/i.test(line);

  if (colour && pages.length >= 2) {
    return `${pages[0]} أسود / ${pages[1]} ألوان ص/د`;
  }

  if (colour) return `${pages[0]} ص/د (أسود وألوان)`;

  return a4 ? `${pages[0]} ص/د (A4)` : `${pages[0]} ص/د`;
}

function availability(
  product: Product | undefined
): string {
  if (!product) return "";

  const stock = Number(product.stock ?? 0);

  if (stock <= 0) return "غير متوفر";

  if (stock <= 5) return `باقي ${stock} بس`;

  return "متوفر";
}

/* اسم قصير للطابعة: الماركة والموديل بس */
const SHORT_NAMES: Record<string, string> = {
  "2E3Ia2uiI9853ySQ81cD": "Epson EcoTank L8050",
  "7MZzgoMdMD3FvhrVSF4U": "HP Laser MFP 136w",
  "BAfgKhsIDPLs8O3AmBxy": "HP LaserJet Pro MFP 4103dw",
  "DP0YPCTc3twFfKOuBmBb": "Epson LQ 350",
  "Fg26JJOkacFh4TKLM3lz": "HP Laser 108a",
  "GLFbEVj1FbaD7WxCrJSR": "HP Laser MFP 136A",
  "JVKmtxHIk4zPbIeGy3Su": "HP Laser 135A",
  "O1JfQQsLNAGkPhPimQWU": "HP Smart Tank 520",
  "O2HR0nThmX28xShsBGre": "Epson EcoTank L11050",
  "PNcIx9lC2hjQQT5GRndP": "Canon i-SENSYS LBP6030B",
  "T637aLrV166IMPOf9SHf": "HP Laser 108W",
  "XptoLZKLKr40MoIb7a7N": "HP LaserJet M111w",
  "ghnCY1aSQA0sz3dColvW": "Epson EcoTank L3350",
  "goq8T0AmrsuOnoi2zX5y": "Canon MF3010",
  "jHV5cPKQaa82F6I9N2ky": "HP LaserJet M111A",
  "jerUW7HrGKOxtpU3NJ4k": "HP LaserJet MFP M141W",
  "kFNnV8FAEu5GoL0wyjLr": "Epson EcoTank L18050",
  "kH8fv3nj3ToItv2lX5lS": "HP LaserJet MFP M141a",
  "l0ciPvKQ937TFyf4pGwn": "Epson EcoTank L3210",
  "lgm3m74fVJAcFdDTs19Y": "Epson EcoTank L14150",
  "lociqES1g5CS2bUt4rJi": "Epson EcoTank L3250",
  "sNnrCttJbR4I4H1qwlMS": "HP LaserJet Pro 4003dw",
  "w0CZqGjcgD88VA97X0Uu": "Canon PIXMA G3410",
  "ynBKUT0dmDKZSeYTYAR2": "HP LaserJet Pro MFP 4103fdw",
};

function shortName(product: Product): string {
  return (
    SHORT_NAMES[String(product.id)] || product.name
  );
}

/* اختيار الطابعة: بحث بالموديل + قايمة */
function PrinterPicker({
  label,
  value,
  printers,
  onPick,
}: {
  label: string;
  value: string;
  printers: Product[];
  onPick: (id: string) => void;
}) {
  const [query, setQuery] = useState("");

  const options = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = q
      ? printers.filter(
          (printer) =>
            shortName(printer)
              .toLowerCase()
              .includes(q) ||
            printer.name.toLowerCase().includes(q)
        )
      : printers;

    if (
      value &&
      !list.some(
        (printer) => String(printer.id) === value
      )
    ) {
      const chosen = printers.find(
        (printer) => String(printer.id) === value
      );

      if (chosen) return [chosen, ...list];
    }

    return list;
  }, [printers, query, value]);

  return (
    <label>
      {label}

      <input
        type="search"
        value={query}
        onChange={(event) =>
          setQuery(event.target.value)
        }
        placeholder="ابحث بالموديل…"
        style={{
          width: "100%",
          padding: "8px",
          marginBottom: "6px",
          boxSizing: "border-box",
        }}
      />

      <select
        value={value}
        onChange={(event) =>
          onPick(event.target.value)
        }
        style={{
          width: "100%",
          maxWidth: "100%",
          padding: "8px",
        }}
      >
        <option value="">اختار طابعة</option>

        {options.map((printer) => (
          <option
            key={printer.id}
            value={printer.id}
          >
            {shortName(printer)}
          </option>
        ))}
      </select>
    </label>
  );
}

function Compare() {
  const { products } = useProducts();

  const [params, setParams] = useSearchParams();

  const printers = useMemo(
    () =>
      products
        .filter(
          (product) =>
            (product.category || "").toUpperCase() ===
            "PRINTER"
        )
        .sort((a, b) =>
          a.name.localeCompare(b.name)
        ),
    [products]
  );

  const byId = useMemo(() => {
    const map = new Map<string, Product>();

    products.forEach((product) =>
      map.set(String(product.id), product)
    );

    return map;
  }, [products]);

  const first = byId.get(params.get("a") || "");

  const second = byId.get(params.get("b") || "");

  /*
   * بنفتكر أول طابعة اختارها، عشان
   * لما يرجع يدوس «قارن» على طابعة
   * تانية نكمّل بدل ما نبدأ من الأول.
   */
  useEffect(() => {
    const a = params.get("a") || "";
    const b = params.get("b") || "";

    if (a && b) clearComparePick();
    else if (a) saveComparePick(a);
  }, [params]);

  function pick(
    key: "a" | "b",
    value: string
  ) {
    const next = new URLSearchParams(params);

    if (value) next.set(key, value);
    else next.delete(key);

    setParams(next, { replace: true });
  }

  /* صف الحبر: الكود وسعرنا */
  function inkCell(
    printer: Product | undefined
  ) {
    if (!printer) return null;

    const row = inkForPrinter(String(printer.id));

    if (!row) {
      return <span>غير متوفر</span>;
    }

    return (
      <div>
        {row.supplies.map((supply) => {
          const ours = supply.productIds
            .map((id) => byId.get(id))
            .filter(Boolean) as Product[];

          return (
            <div
              key={supply.code}
              style={{ marginBottom: "6px" }}
            >
              <strong>
                {supply.code}
              </strong>
              {ours.length === 0 && (
                <div style={{ fontSize: "13px" }}>
                  مش بنبيعه حاليًا
                </div>
              )}
              {ours.map((product) => (
                <div
                  key={product.id}
                  style={{ fontSize: "13px" }}
                >
                  <Link to={`/product/${product.id}`}>
                    {money(Number(product.price))} جنيه
                  </Link>
                </div>
              ))}
            </div>
          );
        })}
        {row.note && (
          <div
            style={{
              fontSize: "12px",
              opacity: 0.75,
            }}
          >
            {row.note}
          </div>
        )}
      </div>
    );
  }

  const rows: {
    label: string;
    value: (
      product: Product | undefined
    ) => React.ReactNode;
  }[] = [
    {
      label: "السعر",
      value: (product) =>
        product ? (
          <strong>
            {money(Number(product.price))} جنيه
          </strong>
        ) : (
          "غير متوفر"
        ),
    },
    {
      label: "التوفر",
      value: (product) => availability(product),
    },
    {
      label: "النوع",
      value: (product) =>
        specValue(product, ["النوع"]) || "غير متوفر",
    },
    {
      label: "سرعة الطباعة",
      value: (product) =>
        compactSpeed(
          specValue(product, ["سرعة الطباعة"])
        ) || "غير متوفر",
    },
    {
      label: "أقصى مقاس ورق",
      value: (product) =>
        specValue(product, [
          "مقاسات الورق",
          "أقصى مقاس",
        ]) || "غير متوفر",
    },
    {
      label: "الواجهات",
      value: (product) =>
        specValue(product, ["الواجهات"]) ||
        "غير متوفر",
    },
    {
      label: "الطباعة على الوجهين",
      value: (product) =>
        specValue(product, [
          "الطباعة على الوجهين",
        ]) || "غير متوفر",
    },
    {
      label: "الحبر أو الخرطوشة",
      value: (product) => inkCell(product),
    },
    {
      label: "الوزن",
      value: (product) =>
        specValue(product, ["الوزن"]) ||
        "غير متوفر",
    },
  ];

  return (
    <section className="product-page">

      <div
        className="product-container"
        dir="rtl"
      >

        <h1>مقارنة طابعتين</h1>

        <style>{`
          @media (max-width: 640px) {
            .cmp-wrap { padding-inline-start: 0 !important; overflow-x: visible !important; }
            .cmp-table { display: block; font-size: 12.5px !important; }
            .cmp-table thead, .cmp-table tbody { display: block; }
            .cmp-table tr {
              display: grid;
              grid-template-columns: 1fr 1fr;
              column-gap: 10px;
              padding: 8px 0;
              border-bottom: 1px solid #eee;
            }
            .cmp-table th, .cmp-table td {
              padding: 0 !important;
              border: 0 !important;
              min-width: 0 !important;
              white-space: normal !important;
              font-size: 12.5px !important;
            }
            .cmp-table tr > *:first-child {
              grid-column: 1 / -1;
              font-size: 11px !important;
              font-weight: 600;
              opacity: 0.65;
              margin-bottom: 4px;
            }
            .cmp-table thead tr > *:first-child { opacity: 0.45; }
            .cmp-table thead tr { border-bottom: 2px solid #e5e5e5; }
          }
        `}</style>

        <p style={{ opacity: 0.8 }}>
          اختار طابعتين من اللي عندنا وشوف
          الفرق بينهم في السعر والسرعة
          والحبر وسعره.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "12px",
            margin: "16px 0 24px",
          }}
        >

          <PrinterPicker
            label="الطابعة الأولى"
            value={params.get("a") || ""}
            printers={printers}
            onPick={(id) => pick("a", id)}
          />

          <PrinterPicker
            label="الطابعة التانية"
            value={params.get("b") || ""}
            printers={printers}
            onPick={(id) => pick("b", id)}
          />

        </div>

        {first && !second && (
          <p
            style={{
              background: "#f0f7f2",
              border: "1px solid #d7e8dc",
              borderRadius: "10px",
              padding: "10px 12px",
              fontSize: "14px",
            }}
          >
            اخترت {shortName(first)}. اختار
            الطابعة التانية عشان المقارنة
            تظهر.
          </p>
        )}

        {!first || !second ? (
          first && !second ? null : (
            <p>
              اختار طابعتين عشان المقارنة تظهر.
            </p>
          )
        ) : (
          <div
            className="cmp-wrap"
            style={{
              overflowX: "auto",
              paddingInlineStart: "72px",
            }}
          >

            <table
              className="cmp-table"
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "14px",
              }}
            >

              <thead>

                <tr>

                  <th
                    style={{
                      textAlign: "right",
                      padding: "10px",
                      borderBottom:
                        "2px solid #e5e5e5",
                    }}
                  >
                    المقارنة
                  </th>

                  {[first, second].map((printer) => (
                    <th
                      key={printer.id}
                      style={{
                        textAlign: "right",
                        padding: "10px",
                        borderBottom:
                          "2px solid #e5e5e5",
                        minWidth: "180px",
                      }}
                    >

                      <Link
                        to={`/product/${printer.id}`}
                        title={printer.name}
                      >
                        {shortName(printer)}
                      </Link>

                    </th>
                  ))}

                </tr>

              </thead>

              <tbody>

                {rows.map((row) => (
                  <tr key={row.label}>

                    <th
                      style={{
                        textAlign: "right",
                        padding: "10px",
                        borderBottom:
                          "1px solid #eee",
                        whiteSpace: "nowrap",
                        verticalAlign: "top",
                      }}
                    >
                      {row.label}
                    </th>

                    {[first, second].map(
                      (printer) => (
                        <td
                          key={printer.id}
                          style={{
                            padding: "10px",
                            borderBottom:
                              "1px solid #eee",
                            verticalAlign: "top",
                          }}
                        >
                          {row.value(printer)}
                        </td>
                      )
                    )}

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </section>
  );
}

export default Compare;
