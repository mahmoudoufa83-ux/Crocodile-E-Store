import "../../styles/FeaturedProducts.css";
import ProductCard from "../common/ProductCard";
import ProductSkeleton from "../common/ProductSkeleton";
import { useProducts } from "../../context/ProductContext";
import { useSearch } from "../../context/SearchContext";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";
import { searchProducts } from "../../utils/search";

function FeaturedProducts() {
  const { products, loading } = useProducts();
  const { search } = useSearch();
  const { language } = useLanguage();
  const t = translations[language];

  const keyword = (search ?? "").trim();

  /*
   * "منتجات مميزة" بتختار 4 منتجات
   * متوفرة وعندها صورة، وبتتغير كل
   * يوم بدل ما تكون أول 4 في الترتيب
   * الثابت من قاعدة البيانات.
   */
  function pickFeatured(
    list: typeof products
  ) {
    const pool = list.filter(
      (product) =>
        (product.stock ?? 0) > 0 &&
        (product.image || "").trim()
    );

    if (!pool.length) {
      return list.slice(0, 4);
    }

    const day = Math.floor(
      Date.now() / 86400000
    );

    const start =
      (day * 4) % pool.length;

    return Array.from(
      { length: Math.min(4, pool.length) },
      (_, index) =>
        pool[(start + index) % pool.length]
    );
  }

  const featuredProducts = keyword
    ? searchProducts(products, keyword).slice(0, 4)
    : pickFeatured(products);

  return (
    <section className="featured">
      <div className="section-title">
        <span>{t.home.ourProducts}</span>

        <h2>{t.home.featuredTitle}</h2>

        <p>{t.home.featuredDescription}</p>
      </div>

      <div className="products-grid">
        {loading && products.length === 0 ? (
          <ProductSkeleton count={4} />
        ) : featuredProducts.length > 0 ? (
          featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))
        ) : (
          <h3
            style={{
              textAlign: "center",
              width: "100%",
              padding: "40px",
            }}
          >
            {t.products.noProducts}
          </h3>
        )}
      </div>
    </section>
  );
}

export default FeaturedProducts;
