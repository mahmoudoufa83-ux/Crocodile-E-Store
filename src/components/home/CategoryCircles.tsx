/*
 * =========================
 * CATEGORY CIRCLES
 * =========================
 *
 * صف دايرة لكل قسم تحت البانر
 * مباشرة: صورة من الكتالوج
 * نفسه واسم القسم تحتها.
 */

import "../../styles/CategoryCircles.css";

import { useMemo } from "react";

import { useNavigate } from "react-router-dom";

import { useFilter } from "../../context/FilterContext";
import { useLanguage } from "../../context/LanguageContext";
import { useProducts } from "../../context/ProductContext";
import { translations } from "../../translations";

const CATEGORIES = [
  { key: "PRINTER", filter: "Printers" },
  { key: "TONER", filter: "Toner" },
  { key: "INK", filter: "Ink" },
  { key: "RIBBON", filter: "Ribbon" },
];

function CategoryCircles() {
  const { language } = useLanguage();
  const t = translations[language];

  const navigate = useNavigate();
  const { setCategory } = useFilter();
  const { products } = useProducts();

  const labels: Record<string, string> = {
    PRINTER: t.home.printers,
    TONER: t.home.toners,
    INK: t.home.ink,
    RIBBON: t.home.ribbon,
  };

  const items = useMemo(
    () =>
      CATEGORIES.map((entry) => {
        const product = products.find(
          (candidate) =>
            (candidate.category || "")
              .toUpperCase() === entry.key &&
            Boolean(candidate.image)
        );

        return {
          ...entry,
          label: labels[entry.key] || entry.key,
          image: product?.image || "",
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [products, language]
  );

  function open(category: string) {
    setCategory(category);

    navigate("/products");
  }

  return (
    <section
      className="cat-circles"
      aria-label={t.home.shopByCategory}
    >
      <div className="cat-circles-row">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            className="cat-circle"
            onClick={() => open(item.filter)}
          >
            <span className="cat-circle-img">
              {item.image ? (
                <img
                  src={item.image}
                  alt=""
                  loading="lazy"
                />
              ) : null}
            </span>

            <span className="cat-circle-name">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default CategoryCircles;
