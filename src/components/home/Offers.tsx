import "../../styles/Offers.css";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

function Offers() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <section className="offers" id="offers">
      <div className="offer-overlay"></div>

      <div className="offer-content">
        <span className="offer-badge">{t.home.offerBadge}</span>

        <h2>
          {t.home.offerTitle1}
          <br />
          {t.home.offerTitle2}
        </h2>

        <p>{t.home.offerDescription}</p>

        <button onClick={() => navigate("/products")}>
          {t.home.shopNow}
        </button>
      </div>
    </section>
  );
}

export default Offers;
