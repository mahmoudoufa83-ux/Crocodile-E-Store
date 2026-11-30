import "../../styles/RecentlyViewed.css";
import ProductCard from "../common/ProductCard";
import { useRecentlyViewed } from "../../context/RecentlyViewedContext";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

function RecentlyViewed() {
  const { viewed } = useRecentlyViewed();
  const { language } = useLanguage();
  const t = translations[language];

  if (viewed.length === 0) {
    return null;
  }

  return (
    <section className="recently-viewed">
      <div className="section-title">
        <span>{t.product.recentlyViewedSpan}</span>

        <h2>{t.product.recentlyViewedTitle}</h2>
      </div>

      <div className="products-grid">
        {viewed.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default RecentlyViewed;
