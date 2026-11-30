import "../../styles/Hero.css";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../context/StoreContext";

function Hero() {
  const navigate = useNavigate();

  const { settings, loading } = useStore();

  // لا تعرض الـ Hero قبل تحميل إعدادات المتجر
  if (loading) {
    return null;
  }

  return (
    <section className="hero">
      <div className="hero-overlay"></div>

      <div className="hero-content">
      

        <span className="hero-badge">
          طابعات • تونر • أحبار
        </span>

        <h1 className="hero-title">
          {settings.storeName.toUpperCase()}
        </h1>

        <h3 className="hero-subtitle">
          أصلي وكومباتبل • أسعار جملة للمحلات والشركات
        </h3>

        <p>
          طابعات وأحبار وتونر أصلية وكومباتبل بأسعار منافسة، فواتير
          إلكترونية وضريبية، وشحن سريع لكل محافظات مصر.
        </p>

        <div className="hero-buttons">
          <button
            className="primary-btn"
            onClick={() => navigate("/products")}
          >
            اتسوق دلوقتي
          </button>

          <button
            className="secondary-btn"
            onClick={() => navigate("/products")}
          >
            شوف المنتجات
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