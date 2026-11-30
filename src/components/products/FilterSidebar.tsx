import "../../styles/FilterSidebar.css";

import { useFilter } from "../../context/FilterContext";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

function FilterSidebar() {
  const { language } = useLanguage();
  const t = translations[language];
  const {
    category,
    setCategory,

    brand,
    setBrand,

    sort,
    setSort,

    maxPrice,
    setMaxPrice,

    inStock,
    setInStock,

    resetFilters,
  } = useFilter();

  return (
    <aside className="filter-sidebar">

      {/* =========================
          FILTER HEADER
      ========================== */}

      <div className="filter-header">

        <h2>{t.products.filter}</h2>

        <button
          className="reset-btn"
          onClick={resetFilters}
          type="button"
        >
          {t.products.reset}
        </button>

      </div>

      {/* =========================
          CATEGORY
      ========================== */}

      <div className="filter-group">

        <label htmlFor="category-filter">
          {t.products.category}
        </label>

        <select
          id="category-filter"
          value={category}
          onChange={(e) =>
            setCategory(e.target.value)
          }
        >
          <option value="All">{t.products.all}</option>
          <option value="Printers">{t.products.printers}</option>
          <option value="Ink">{t.products.ink}</option>
          <option value="Toner">{t.products.toner}</option>
        </select>

      </div>

      {/* =========================
          BRAND
      ========================== */}

      <div className="filter-group">

        <label htmlFor="brand-filter">
          {t.products.brand}
        </label>

        <select
          id="brand-filter"
          value={brand}
          onChange={(e) =>
            setBrand(e.target.value)
          }
        >
          <option value="All">{t.products.all}</option>
          <option value="HP">HP</option>
          <option value="Canon">Canon</option>
          <option value="Epson">Epson</option>
          <option value="Brother">Brother</option>
        </select>

      </div>

      {/* =========================
          MAXIMUM PRICE
      ========================== */}

      <div className="filter-group">

        <label htmlFor="price-filter">
          {t.products.maximumPrice}
        </label>

        <input
          id="price-filter"
          type="range"
          min="0"
          max="50000"
          step="100"
          value={maxPrice}
          onChange={(e) =>
            setMaxPrice(
              Number(e.target.value)
            )
          }
        />

        <span className="price-value">
          {maxPrice.toLocaleString()} {t.products.egp}
        </span>

      </div>

      {/* =========================
          STOCK
      ========================== */}

      <div className="filter-group">

        <label className="checkbox">

          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) =>
              setInStock(e.target.checked)
            }
          />

          <span>
            {t.products.availableOnly}
          </span>

        </label>

      </div>

      {/* =========================
          SORT
      ========================== */}

      <div className="filter-group">

        <label htmlFor="sort-filter">
          {t.products.sortBy}
        </label>

        <select
          id="sort-filter"
          value={sort}
          onChange={(e) =>
            setSort(e.target.value)
          }
        >
          <option value="Newest">{t.products.newest}</option>
          <option value="Price Low">{t.products.priceLow}</option>
          <option value="Price High">{t.products.priceHigh}</option>
          <option value="Rating">{t.products.rating}</option>
        </select>

      </div>

    </aside>
  );
}

export default FilterSidebar;