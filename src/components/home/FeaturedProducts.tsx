import "../../styles/FeaturedProducts.css";
import ProductCard from "../common/ProductCard";
import { useProducts } from "../../context/ProductContext";
import { useSearch } from "../../context/SearchContext";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

function FeaturedProducts() {
  const { products } = useProducts();
  const { search } = useSearch();
  const { language } = useLanguage();
  const t = translations[language];

  const keyword = (search ?? "").toLowerCase();

  const featuredProducts = products
    .filter((product) => {
      const name = (product.name ?? "").toLowerCase();
      const brand = (product.brand ?? "").toLowerCase();
      const category = (product.category ?? "").toLowerCase();

      return (
        name.includes(keyword) ||
        brand.includes(keyword) ||
        category.includes(keyword)
      );
    })
    .slice(0, 4);

  return (
    <section className="featured">
      <div className="section-title">
        <span>{t.home.ourProducts}</span>

        <h2>{t.home.featuredTitle}</h2>

        <p>{t.home.featuredDescription}</p>
      </div>

      <div className="products-grid">
        {featuredProducts.length > 0 ? (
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
