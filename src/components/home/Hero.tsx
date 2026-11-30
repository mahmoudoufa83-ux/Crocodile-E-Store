import "../../styles/Hero.css";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

function Hero() {
  const navigate = useNavigate();
  const { settings, loading } = useStore();
  const { language } = useLanguage();
  const t = translations[language];

  // لا تعرض الـ Hero قبل تحميل إعدادات المتجر
  if (loading) {
    return null;
  }

  return (
    <section className="hero">
      <div className="hero-overlay"></div>

      <div className="hero-content">
        <span className="hero-badge">{t.home.premiumBadge}</span>

        <h1 className="hero-title">{settings.storeName.toUpperCase()}</h1>

        <h3 className="hero-subtitle">{t.home.heroSubtitle}</h3>

        <p>{t.home.heroDescription}</p>

        <div className="hero-buttons">
          <button
            className="primary-btn"
            onClick={() => navigate("/products")}
          >
            {t.home.shopNow}
          </button>

          <button
            className="secondary-btn"
            onClick={() => navigate("/products")}
          >
            {t.home.viewProducts}
          </button>
        </div>
      </div>

      <div className="hero-scroll">
        <span>Scroll</span>
        <div className="scroll-line"></div>
      </div>
    </section>
  );
}

export default Hero;
