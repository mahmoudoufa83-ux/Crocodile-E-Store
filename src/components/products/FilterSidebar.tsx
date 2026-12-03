import { useMemo } from "react";

import { useFilter } from "../../context/FilterContext";
import { useProducts } from "../../context/ProductContext";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";
import "../../styles/FilterSidebar.css";

const MAX_PRICE = 100000;

type RadioGroupProps = {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  name: string;
};

function RadioGroup({ label, options, value, onChange, name }: RadioGroupProps) {
  return (
    <details className="filter-group" open>
      <summary className="filter-group-title">
        {label}
        <span className="filter-chevron" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </summary>
      <div className="filter-group-body">
        {options.map((opt) => (
          <label key={opt.value} className="filter-option">
            <input
              type="radio"
              name={name}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </details>
  );
}

function Chevron() {
  return (
    <span className="filter-chevron" aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function FilterSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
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
  const { language } = useLanguage();
  const t = translations[language];

  const { products } = useProducts();

  /*
   * الماركات بتتبني من المنتجات نفسها،
   * عشان أي ماركة جديدة تنزل تظهر في
   * الفلتر لوحدها من غير تعديل كود.
   */
  const brandOptions = useMemo(() => {
    const brands = new Map<
      string,
      { label: string; count: number }
    >();

    products.forEach((product) => {
      const name = (product.brand || "").trim();

      if (!name) return;

      const key = name.toLowerCase();

      const current = brands.get(key);

      if (current) {
        current.count += 1;
      } else {
        brands.set(key, { label: name, count: 1 });
      }
    });

    return [...brands.entries()]
      .sort((a, b) => b[1].count - a[1].count)
      .map(([key, info]) => ({
        value: key,
        label: info.label,
      }));
  }, [products]);

  return (
    <>
      {open && <div className="filter-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`filter-sidebar${open ? " open" : ""}`} aria-label={t.products.filter}>
        <div className="filter-head">
          <h2>{t.products.filter}</h2>
          <button type="button" className="filter-close" onClick={onClose} aria-label="Close filters">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <RadioGroup
          name="sort"
          label={t.products.sortBy}
          value={sort}
          onChange={setSort}
          options={[
            { value: "Newest", label: t.products.newest },
            { value: "Price Low", label: t.products.priceLow },
            { value: "Price High", label: t.products.priceHigh },
            { value: "Rating", label: t.products.rating },
          ]}
        />

        <RadioGroup
          name="category"
          label={t.products.category}
          value={category}
          onChange={setCategory}
          options={[
            { value: "All", label: t.products.all },
            { value: "Printers", label: t.products.printers },
            { value: "Ink", label: t.products.ink },
            { value: "Toner", label: t.products.toner },
            { value: "Ribbon", label: t.products.ribbon },
          ]}
        />

        <RadioGroup
          name="brand"
          label={t.products.brand}
          value={brand}
          onChange={setBrand}
          options={[
            { value: "All", label: t.products.all },
            ...brandOptions,
          ]}
        />

        <details className="filter-group" open>
          <summary className="filter-group-title">
            {t.products.maximumPrice}
            <Chevron />
          </summary>
          <div className="filter-group-body">
            <div className="price-value">
              {maxPrice.toLocaleString()} {t.products.egp}
            </div>
            <input
              type="range"
              min={0}
              max={MAX_PRICE}
              step={1000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              aria-label={t.products.maximumPrice}
            />
          </div>
        </details>

        <details className="filter-group" open>
          <summary className="filter-group-title">
            {t.products.availableOnly}
            <Chevron />
          </summary>
          <div className="filter-group-body">
            <label className="filter-option">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
              />
              <span>{t.products.availableOnly}</span>
            </label>
          </div>
        </details>

        <div className="filter-actions">
          <button type="button" className="filter-reset" onClick={resetFilters}>
            {t.products.reset}
          </button>
          <button type="button" className="filter-apply" onClick={onClose}>
            {t.products.applyFilters}
          </button>
        </div>
      </aside>
    </>
  );
}

export default FilterSidebar;
