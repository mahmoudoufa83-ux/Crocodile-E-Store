import "../../styles/Hero.css";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";

import { useNavigate } from "react-router-dom";

import { FaSearch } from "react-icons/fa";

import { useStore } from "../../context/StoreContext";
import { useLanguage } from "../../context/LanguageContext";
import { useProducts } from "../../context/ProductContext";
import { useSearch } from "../../context/SearchContext";
import { translations } from "../../translations";

/*
 * الهيرو بقى بيعرض منتجات حقيقية من
 * المتجر، وبحث كبير بالرقم، وزرار شراء
 * واحد واضح.
 */

function Hero() {
  const navigate = useNavigate();

  const { settings, loading } = useStore();

  const {
    language,
    isArabic,
  } = useLanguage();

  const { products } = useProducts();

  const { setSearch } = useSearch();

  const t = translations[language];

  const [term, setTerm] = useState("");

  /*
   * تلات صور منتجات من المتجر نفسه:
   * واحدة من كل قسم الأول، وبعدها
   * نكمل من باقي المنتجات.
   */

  const showcase = useMemo(() => {
    const withImage = products.filter(
      (product) =>
        typeof product.image === "string" &&
        product.image.startsWith("http")
    );

    const picked: typeof withImage = [];

    const categories = new Set<string>();

    withImage.forEach((product) => {
      const key = (
        product.category || ""
      ).toLowerCase();

      if (categories.has(key)) return;

      categories.add(key);

      picked.push(product);
    });

    withImage.forEach((product) => {
      if (picked.length >= 3) return;

      if (!picked.includes(product)) {
        picked.push(product);
      }
    });

    return picked.slice(0, 3);
  }, [products]);

  if (loading) {
    return null;
  }

  function submitSearch(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSearch(term.trim());

    navigate("/products");
  }

  return (
    <section className="hero">
      <div className="hero-inner">
        <div
          className="hero-content"
          dir={isArabic ? "rtl" : "ltr"}
        >
          <span className="hero-badge">
            {t.home.premiumBadge}
          </span>

          <h1 className="hero-title">
            {settings.storeName}
          </h1>

          <h3 className="hero-subtitle">
            {t.home.heroSubtitle}
          </h3>

          <p className="hero-description">
            {t.home.heroDescription}
          </p>

          <form
            className="hero-search"
            onSubmit={submitSearch}
            role="search"
          >
            <input
              type="text"
              value={term}
              onChange={(event) =>
                setTerm(event.target.value)
              }
              placeholder={
                t.home.heroSearchPlaceholder
              }
              aria-label={
                t.home.heroSearchPlaceholder
              }
            />

            <button
              type="submit"
              aria-label={
                t.home.heroSearchAction
              }
            >
              <FaSearch />

              <span>
                {t.home.heroSearchAction}
              </span>
            </button>
          </form>

          <button
            type="button"
            className="hero-cta"
            onClick={() =>
              navigate("/products")
            }
          >
            {t.home.shopNow}
          </button>
        </div>

        {showcase.length > 0 && (
          <div className="hero-showcase">
            {showcase.map((product, index) => (
              <button
                key={String(product.id)}
                type="button"
                className={`hero-card hero-card-${index + 1}`}
                onClick={() =>
                  navigate(
                    `/product/${product.id}`
                  )
                }
                aria-label={product.name}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  loading={
                    index === 0
                      ? "eager"
                      : "lazy"
                  }
                />

                <span>{product.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Hero;
