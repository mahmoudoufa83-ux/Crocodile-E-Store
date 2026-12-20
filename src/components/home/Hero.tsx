import "../../styles/Hero.css";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";

import { useLocation, useNavigate } from "react-router-dom";

import { FaSearch } from "react-icons/fa";

import { useStore } from "../../context/StoreContext";
import { useLanguage } from "../../context/LanguageContext";
import { useProducts } from "../../context/ProductContext";
import { useSearch } from "../../context/SearchContext";

import { searchProducts } from "../../utils/search";
import { translations } from "../../translations";

/*
 * الهيرو بقى بيعرض منتجات حقيقية من
 * المتجر، وبحث كبير بالرقم، وزرار شراء
 * واحد واضح.
 */

function Hero() {
  const navigate = useNavigate();

  const location = useLocation();

  const searchRef =
    useRef<HTMLInputElement>(null);

  const focusRequested =
    (
      location.state as {
        focusSearch?: boolean;
      } | null
    )?.focusSearch === true;

  /*
   * لما حد يدوس زرار البحث في
   * الشريط السفلي، بنجيب الهيرو
   * ونركز على خانة البحث.
   */

  useEffect(() => {
    if (!focusRequested) return;

    let tries = 0;

    const tick = () => {
      const input = searchRef.current;

      if (input) {
        input.scrollIntoView({
          block: "center",
          behavior: "smooth",
        });

        input.focus();

        if (document.activeElement === input) {
          navigate(location.pathname, {
            replace: true,
            state: null,
          });

          return;
        }
      }

      if (tries < 10) {
        tries += 1;

        setTimeout(tick, 120);
      }
    };

    tick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequested]);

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
   * نفس اقتراحات البحث اللي في الهيدر،
   * بس تحت خانة الهيرو.
   */

  const [showResults, setShowResults] =
    useState(false);

  const formRef =
    useRef<HTMLFormElement>(null);

  const searchResults = useMemo(
    () =>
      term.trim() === ""
        ? []
        : searchProducts(products, term).slice(
            0,
            6
          ),
    [products, term]
  );

  useEffect(() => {
    function handleClickOutside(
      event: MouseEvent
    ) {
      const form = formRef.current;

      if (!form) return;

      if (
        !form.contains(event.target as Node)
      ) {
        setShowResults(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  function openProduct(
    productId: string | number
  ) {
    setShowResults(false);

    setTerm("");

    navigate(`/product/${String(productId)}`);
  }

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

    setShowResults(false);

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
            {isArabic
              ? settings.storeName
              : t.home.storeName}
          </h1>

          <h3 className="hero-subtitle">
            {t.home.heroSubtitle}
          </h3>

          <p className="hero-description">
            {t.home.heroDescription}
          </p>

          <form
            ref={formRef}
            className="hero-search"
            onSubmit={submitSearch}
            role="search"
          >
            <input
              id="hero-search-input"
              ref={searchRef}
              type="text"
              value={term}
              onFocus={() => {
                if (term.trim() !== "") {
                  setShowResults(true);
                }
              }}
              onChange={(event) => {
                const value =
                  event.target.value;

                setTerm(value);

                setShowResults(
                  value.trim() !== ""
                );
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setShowResults(false);
                }
              }}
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

            {showResults &&
              term.trim() !== "" && (
                <div className="search-results hero-search-results">

                  {searchResults.length > 0 ? (
                    searchResults.map(
                      (product) => (
                        <button
                          type="button"
                          key={String(product.id)}
                          className="search-result-item"
                          onClick={() =>
                            openProduct(
                              product.id
                            )
                          }
                        >
                          <img
                            src={
                              product.image ||
                              "https://via.placeholder.com/60x60?text=No+Image"
                            }
                            alt={
                              product.name ||
                              "Product"
                            }
                          />

                          <div className="search-result-info">

                            <h4>
                              {product.name ||
                                (isArabic
                                  ? "منتج بدون اسم"
                                  : "Unnamed Product")}
                            </h4>

                            <span>
                              {product.brand ||
                                (isArabic
                                  ? "غير معروف"
                                  : "Unknown")}
                            </span>

                            <strong>
                              {(
                                product.price ?? 0
                              ).toLocaleString()}{" "}
                              EGP
                            </strong>

                          </div>
                        </button>
                      )
                    )
                  ) : (
                    <div className="search-no-results">
                      {isArabic
                        ? "لا توجد منتجات 🔍"
                        : "No Products Found 🔍"}
                    </div>
                  )}

                </div>
              )}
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
