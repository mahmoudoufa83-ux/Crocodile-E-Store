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

import { useMemo } from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import { useProducts } from "../context/ProductContext";

import { inkForPrinter } from "../data/printerInk";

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

function availability(
  product: Product | undefined
): string {
  if (!product) return "";

  const stock = Number(product.stock ?? 0);

  if (stock <= 0) return "غير متوفر";

  if (stock <= 5) return `باقي ${stock} بس`;

  return "متوفر";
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
        specValue(product, [
          "سرعة الطباعة",
        ]) || "غير متوفر",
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

          <label>
            الطابعة الأولى
            <select
              value={params.get("a") || ""}
              onChange={(event) =>
                pick("a", event.target.value)
              }
              style={{
                width: "100%",
                maxWidth: "100%",
                padding: "8px",
              }}
            >
              <option value="">
                اختار طابعة
              </option>
              {printers.map((printer) => (
                <option
                  key={printer.id}
                  value={printer.id}
                >
                  {printer.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            الطابعة التانية
            <select
              value={params.get("b") || ""}
              onChange={(event) =>
                pick("b", event.target.value)
              }
              style={{
                width: "100%",
                maxWidth: "100%",
                padding: "8px",
              }}
            >
              <option value="">
                اختار طابعة
              </option>
              {printers.map((printer) => (
                <option
                  key={printer.id}
                  value={printer.id}
                >
                  {printer.name}
                </option>
              ))}
            </select>
          </label>

        </div>

        {!first || !second ? (
          <p>
            اختار طابعتين عشان المقارنة تظهر.
          </p>
        ) : (
          <div
            style={{
              overflowX: "auto",
              paddingInlineStart: "72px",
            }}
          >

            <table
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
                      >
                        {printer.name}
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
