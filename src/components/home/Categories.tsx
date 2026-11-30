import "../../styles/Categories.css";

import { FaArrowRight } from "react-icons/fa";

import { useNavigate } from "react-router-dom";
import { useFilter } from "../../context/FilterContext";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

function Categories() {
  const { language } = useLanguage();
  const t = translations[language];
  const navigate = useNavigate();
  const { setCategory } = useFilter();

  function goToCategory(category: string) {
    // تحديد الكاتيجوري في الفلتر
    setCategory(category);

    // الانتقال لصفحة المنتجات
    navigate("/products");
  }

  return (
    <section id="categories" className="categories-section">
      <div className="section-title">
        <span>{t.home.categoriesSpan}</span>

        <h2>{t.home.shopByCategory}</h2>

        <p>
          {t.home.categoriesDescription}
        </p>
      </div>

      <div className="category-grid">

        {/* =========================
            PRINTERS
        ========================== */}
        <div
          className="category-card"
          onClick={() => goToCategory("Printers")}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" ||
              event.key === " "
            ) {
              goToCategory("Printers");
            }
          }}
        >
          <div className="category-icon">
            <img src="/images/category-printer.svg" alt="Printers" />
          </div>

          <h3>{t.home.printers}</h3>

          <p>
            {t.home.printersDescription}
          </p>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              goToCategory("Printers");
            }}
          >
            {t.home.explore}
            <FaArrowRight />
          </button>
        </div>

        {/* =========================
            TONERS
        ========================== */}
        <div
          className="category-card"
          onClick={() => goToCategory("Toner")}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" ||
              event.key === " "
            ) {
              goToCategory("Toner");
            }
          }}
        >
          <div className="category-icon">
            <img src="/images/category-toner.svg" alt="Toners" />
          </div>

          <h3>{t.home.toners}</h3>

          <p>
            {t.home.tonersDescription}
          </p>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              goToCategory("Toner");
            }}
          >
            {t.home.explore}
            <FaArrowRight />
          </button>
        </div>

        {/* =========================
            INK
        ========================== */}
        <div
          className="category-card"
          onClick={() => goToCategory("Ink")}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" ||
              event.key === " "
            ) {
              goToCategory("Ink");
            }
          }}
        >
          <div className="category-icon">
            <img src="/images/category-ink.svg" alt="Ink" />
          </div>

          <h3>{t.home.ink}</h3>

          <p>
            {t.home.inkDescription}
          </p>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              goToCategory("Ink");
            }}
          >
            {t.home.explore}
            <FaArrowRight />
          </button>
        </div>

      </div>
    </section>
  );
}

export default Categories;