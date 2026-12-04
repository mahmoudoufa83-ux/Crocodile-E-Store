import "../../styles/BestSellers.css";

import ProductCard from "../common/ProductCard";
import ProductSkeleton from "../common/ProductSkeleton";

import { useProducts } from "../../context/ProductContext";
import { useSearch } from "../../context/SearchContext";
import { useLanguage } from "../../context/LanguageContext";

import { translations } from "../../translations";
import { searchProducts } from "../../utils/search";
import bestSellerIds from "../../data/bestSellers";

/*
 * قسم "الأكثر مبيعًا": بيعرض المنتجات
 * اللي بتتباع أكتر، والترتيب جاي من
 * أوردرات المتجر نفسها.
 */

function BestSellers() {
  const { products, loading } = useProducts();

  const { search } = useSearch();

  const { language } = useLanguage();

  const t = translations[language];

  const keyword = (search ?? "").trim();

  function pickBestSellers(
    list: typeof products
  ) {
    const byId = new Map(
      list.map((product) => [product.id, product])
    );

    const ranked = bestSellerIds
      .map((id) => byId.get(id))
      .filter(
        (product): product is (typeof products)[number] =>
          Boolean(product)
      );

    if (ranked.length >= 4) {
      return ranked.slice(0, 8);
    }

    const extras = list.filter(
      (product) =>
        (product.stock ?? 0) > 0 &&
        (product.image || "").trim() &&
        !bestSellerIds.includes(product.id)
    );

    return [...ranked, ...extras].slice(0, 8);
  }

  const picks = keyword
    ? searchProducts(products, keyword).slice(0, 8)
    : pickBestSellers(products);

  return (
    <section className="bestsellers">
      <div className="section-title">
        <span>{t.home.bestSellersSpan}</span>

        <h2>{t.home.bestSellersTitle}</h2>

        <p>{t.home.bestSellersDescription}</p>
      </div>

      <div className="products-grid">
        {loading && products.length === 0 ? (
          <ProductSkeleton count={4} />
        ) : picks.length > 0 ? (
          picks.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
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

export default BestSellers;
