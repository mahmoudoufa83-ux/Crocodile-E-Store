import "../styles/ProductPage.css";

import { useEffect, useMemo, useState } from "react";

import { Link } from "react-router-dom";

import ProductCard from "../components/common/ProductCard";
import ProductSkeleton from "../components/common/ProductSkeleton";
import FilterSidebar from "../components/products/FilterSidebar";
import Reveal from "../components/common/Reveal";

import { useSearch } from "../context/SearchContext";
import { useStore } from "../context/StoreContext";
import { useFilter } from "../context/FilterContext";
import { useProducts } from "../context/ProductContext";

import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";
import { searchProducts } from "../utils/search";

function Products() {
  const { language } = useLanguage();
  const t = translations[language];
  const [filterOpen, setFilterOpen] = useState(false);
  const { search } = useSearch();
  const { products, loading, catalogError } =
    useProducts();

  const { settings } = useStore();

  const {
    category,
    brand,
    sort,
    maxPrice,
    inStock,
  } = useFilter();

  const keyword = (search || "").trim().toLowerCase();

  /*
   * =========================
   * SEARCH
   * =========================
   *
   * بيشتغل بالعربي والانجليزي، وبيجيب
   * كمان المنتجات اللي بتشتغل مع بعض
   * (الطابعة وأحبارها وتونرها) عن طريق
   * أرقام الموديلات.
   */

  const searchResults = useMemo(
    () =>
      keyword
        ? searchProducts(products, search)
        : [],
    [products, search, keyword]
  );

  const searchRank = useMemo(() => {
    const ranks = new Map<string, number>();

    searchResults.forEach(
      (product, index) => {
        ranks.set(String(product.id), index);
      }
    );

    return ranks;
  }, [searchResults]);

  /*
   * =========================
   * SEO محلي لصفحة المنتجات
   * =========================
   *
   * العنوان والوصف بيتغيروا حسب
   * الفلتر (category / brand) المختار،
   * وده بيدي محتوى SEO مختلف لكل
   * تركيبة فلتر بدل عنوان ثابت.
   */

  useEffect(() => {
    const brandPart =
      brand && brand !== "All"
        ? `${brand} `
        : "";

    const categoryPart =
      category && category !== "All"
        ? `${category} `
        : "منتجات ";

    const siteBrand =
      language === "ar"
        ? "كروكودايل للأحبار"
        : "Crocodile Print Solutions";

    const pageTitle = `${brandPart}${categoryPart}طابعات وأحبار وتونر في مصر | ${siteBrand}`;

    const pageDescription = `تسوق ${brandPart}${categoryPart}طابعات، أحبار، وتونر أونلاين في مصر بأفضل الأسعار. توصيل سريع لجميع المحافظات: القاهرة، الجيزة، الإسكندرية، وباقي مصر مع Crocodile Print Solutions.`;

    /*
     * TITLE
     */
    document.title = pageTitle;

    /*
     * DESCRIPTION
     */
    let descriptionMeta =
      document.querySelector(
        'meta[name="description"]'
      ) as HTMLMetaElement | null;

    if (!descriptionMeta) {
      descriptionMeta =
        document.createElement("meta");

      descriptionMeta.name =
        "description";

      document.head.appendChild(
        descriptionMeta
      );
    }

    descriptionMeta.content =
      pageDescription;

    /*
     * ROBOTS
     */
    let robotsMeta =
      document.querySelector(
        'meta[name="robots"]'
      ) as HTMLMetaElement | null;

    if (!robotsMeta) {
      robotsMeta =
        document.createElement("meta");

      robotsMeta.name = "robots";

      document.head.appendChild(
        robotsMeta
      );
    }

    robotsMeta.content =
      "index, follow";

    /*
     * CANONICAL
     */
    let canonical =
      document.querySelector(
        'link[rel="canonical"]'
      ) as HTMLLinkElement | null;

    if (!canonical) {
      canonical =
        document.createElement("link");

      canonical.rel = "canonical";

      document.head.appendChild(
        canonical
      );
    }

    canonical.href =
      "https://crocodilehp.com/products";

    /*
     * OPEN GRAPH
     */
    function setMetaProperty(
      property: string,
      content: string
    ) {
      let meta =
        document.querySelector(
          `meta[property="${property}"]`
        ) as HTMLMetaElement | null;

      if (!meta) {
        meta =
          document.createElement(
            "meta"
          );

        meta.setAttribute(
          "property",
          property
        );

        document.head.appendChild(
          meta
        );
      }

      meta.content = content;
    }

    setMetaProperty(
      "og:title",
      pageTitle
    );

    setMetaProperty(
      "og:description",
      pageDescription
    );

    setMetaProperty(
      "og:url",
      "https://crocodilehp.com/products"
    );

    setMetaProperty(
      "og:type",
      "website"
    );

    /*
     * CLEANUP عند مغادرة الصفحة
     */
    return () => {
      document.title =
        language === "ar"
          ? "كروكودايل للأحبار | طابعات وأحبار وتونر"
          : "Crocodile Print Solutions | Printers, Inks & Toners";
    };
  }, [category, brand, language]);

  /*
   * توحيد اسم الـ Category
   *
   * مثال:
   * Toner   -> toner
   * Toners  -> toner
   * TONER   -> toner
   * Printers -> printer
   */
  function normalizeCategory(value: string) {
    const normalized = (value || "")
      .trim()
      .toLowerCase();

    if (normalized === "printers") {
      return "printer";
    }

    if (normalized === "toners") {
      return "toner";
    }

    if (normalized === "inks") {
      return "ink";
    }

    return normalized;
  }

  const selectedCategory =
    normalizeCategory(category);

  let filteredProducts = products.filter(
    (product) => {
      const productBrand = (
        product.brand || ""
      ).toLowerCase();

      const productCategory = normalizeCategory(
        product.category || ""
      );

      /*
       * SEARCH
       */
      const matchSearch =
        keyword === "" ||
        searchRank.has(String(product.id));

      /*
       * CATEGORY
       *
       * All = كل المنتجات
       *
       * غير كده بنقارن بعد توحيد الاسم
       */
      const matchCategory =
        category === "All" ||
        productCategory === selectedCategory;

      /*
       * BRAND
       */
      const matchBrand =
        brand === "All" ||
        productBrand ===
          brand.trim().toLowerCase();

      /*
       * PRICE
       */
      const matchPrice =
        (product.price || 0) <= maxPrice;

      /*
       * STOCK
       */
      const matchStock =
        !inStock ||
        (product.stock || 0) > 0;

      return (
        matchSearch &&
        matchCategory &&
        matchBrand &&
        matchPrice &&
        matchStock
      );
    }
  );

  /*
   * SORT
   */
  switch (sort) {
    case "Price Low":
      filteredProducts.sort(
        (a, b) =>
          (a.price || 0) -
          (b.price || 0)
      );
      break;

    case "Price High":
      filteredProducts.sort(
        (a, b) =>
          (b.price || 0) -
          (a.price || 0)
      );
      break;

    case "Rating":
      filteredProducts.sort(
        (a, b) =>
          (b.rating || 0) -
          (a.rating || 0)
      );
      break;

    default:
      break;
  }

  /*
   * ترتيب نتائج البحث: الأقرب للكلمة الأول،
   * وبعده المنتجات المرتبطة بيها.
   */
  if (keyword && sort === "Newest") {
    filteredProducts.sort(
      (a, b) =>
        (searchRank.get(String(a.id)) ?? 1e9) -
        (searchRank.get(String(b.id)) ?? 1e9)
    );
  }

  /*
   * عرض المنتجات على دفعات عشان
   * الصفحة متبقاش تقيلة على الموبايل
   * (216 منتج مرة واحدة).
   */

  const [visibleCount, setVisibleCount] =
    useState(24);

  useEffect(() => {
    setVisibleCount(24);
  }, [
    category,
    brand,
    sort,
    maxPrice,
    inStock,
    keyword,
  ]);

  const visibleProducts =
    filteredProducts.slice(0, visibleCount);

  return (
    <section className="products-page">
      <div className="products-layout">

        {/* =========================
            FILTER
        ========================== */}

        <aside className="products-filter">
          <FilterSidebar open={filterOpen} onClose={() => setFilterOpen(false)} />
        </aside>

        {/* =========================
            PRODUCTS
        ========================== */}

        <div className="products-content">

          {/* =========================
              FREE SHIPPING BANNER
          ========================== */}


          <button
            type="button"
            className="filter-open-btn"
            onClick={() => setFilterOpen(true)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            {t.products.filter}
          </button>

          <div className="section-title">
            <span>{t.products.ourStore}</span>

            <h2>{t.products.allProducts}</h2>

            <p>
              {t.products.showing}{" "}
              {filteredProducts.length}{" "}
              {t.products.productsWord}
            </p>

            <Link
              to="/compare"
              className="compare-link"
            >
              {t.products.comparePrinters}
            </Link>
          </div>

          <div className="products-grid">

            {loading && products.length === 0 ? (
              <ProductSkeleton count={8} />
            ) : catalogError &&
              products.length === 0 ? (
              <div className="catalog-error">
                <p>{t.products.catalogUnavailable}</p>

                <a
                  href={`https://wa.me/${(
                    settings.whatsapp || ""
                  ).replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.products.catalogWhatsapp}
                </a>
              </div>
            ) : filteredProducts.length > 0 ? (
              visibleProducts.map(
                (product, index) => (
                  <Reveal
                    key={product.id}
                    delay={
                      (index % 8) * 70
                    }
                  >
                    <ProductCard
                      product={product}
                    />
                  </Reveal>
                )
              )
            ) : (
              <div
                style={{
                  width: "100%",
                  textAlign: "center",
                  padding: "60px 20px",
                }}
              >
                <div
                  style={{
                    fontSize: "22px",
                    fontWeight: "600",
                  }}
                >
                  {t.products.noProducts} 🔍
                </div>

                <p
                  style={{
                    margin: "12px auto 0",
                    maxWidth: "420px",
                    fontSize: "15px",
                    lineHeight: 1.8,
                    color: "#5b6b5f",
                  }}
                >
                  {t.products.noProductsHint}
                </p>

                <a
                  href="https://wa.me/201025864809"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-block",
                    marginTop: "18px",
                    padding: "12px 26px",
                    borderRadius: "999px",
                    background: "#25d366",
                    color: "#ffffff",
                    fontSize: "15px",
                    fontWeight: "600",
                    textDecoration: "none",
                  }}
                >
                  {t.products.noProductsWhatsapp}
                </a>
              </div>
            )}

          </div>

          {filteredProducts.length >
            visibleCount && (
            <div className="load-more-wrap">
              <button
                type="button"
                className="load-more-btn"
                onClick={() =>
                  setVisibleCount(
                    (count) => count + 24
                  )
                }
              >
                {t.products.loadMore}
              </button>
            </div>
          )}

        </div>

      </div>
    </section>
  );
}

export default Products;