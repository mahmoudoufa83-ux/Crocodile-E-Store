import "../../styles/Brands.css";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

function Brands() {
  const { language } = useLanguage();
  const t = translations[language];

  const brands = [
    {
      name: "HP",
      desc: t.home.brandHp,
    },
    {
      name: "Canon",
      desc: t.home.brandCanon,
    },
    {
      name: "Brother",
      desc: t.home.brandBrother,
    },
    {
      name: "Epson",
      desc: t.home.brandEpson,
    },
    {
      name: "Xerox",
      desc: t.home.brandXerox,
    },
    {
      name: "Pantum",
      desc: t.home.brandPantum,
    },
  ];

  return (
    <section className="brands" id="brands">
      <div className="section-title">
        <span>{t.home.brandsSpan}</span>

        <h2>{t.home.brandsTitle}</h2>

        <p>{t.home.brandsDescription}</p>
      </div>

      <div className="brands-grid">
        {brands.map((brand) => (
          <div className="brand-card" key={brand.name}>
            <h2>{brand.name}</h2>
            <span>{brand.desc}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Brands;
