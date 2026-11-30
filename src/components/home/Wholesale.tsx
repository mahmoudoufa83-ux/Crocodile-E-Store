import "../../styles/Wholesale.css";
import { useStore } from "../../context/StoreContext";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

function Wholesale() {
  const { settings } = useStore();
  const { language } = useLanguage();
  const t = translations[language];

  const whatsappNumber = (settings.whatsapp || "201025864809").replace(
    /[^0-9]/g,
    ""
  );

  return (
    <section className="wholesale" id="wholesale">
      <div className="section-title">
        <span>{t.home.wholesaleSpan}</span>

        <h2>{t.home.wholesaleTitle}</h2>

        <p>{t.home.wholesaleDescription}</p>
      </div>

      <div className="wholesale-actions">
        <a
          className="primary-btn"
          href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
            t.home.wholesaleMessage
          )}`}
          target="_blank"
          rel="noreferrer"
        >
          {t.home.wholesaleCta}
        </a>
      </div>
    </section>
  );
}

export default Wholesale;
