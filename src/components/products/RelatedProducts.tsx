import "../../styles/RelatedProducts.css";
import ProductCard from "../common/ProductCard";
import { useProducts } from "../../context/ProductContext";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

type Props = {
  category: string;
  currentId: string;
};

function RelatedProducts({ category, currentId }: Props) {
  const { products } = useProducts();
  const { language } = useLanguage();
  const t = translations[language];

  const related = products
    .filter(
      (product) =>
        product.category === category && product.id !== currentId
    )
    .slice(0, 4);

  if (related.length === 0) {
    return null;
  }

  return (
    <section className="related-products">
      <div className="section-title">
        <span>{t.product.recommendedForYou}</span>

        <h2>{t.product.youMayAlsoLike}</h2>
      </div>

      <div className="products-grid">
        {related.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default RelatedProducts;
