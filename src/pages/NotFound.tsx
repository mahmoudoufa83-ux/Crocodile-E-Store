import { Link } from "react-router-dom";

import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";

import "../styles/NotFound.css";

function NotFound() {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <section className="not-found-page">
      <div className="not-found-card">
        <span className="not-found-code">
          {t.notFound.code}
        </span>

        <h1>{t.notFound.title}</h1>

        <p>{t.notFound.message}</p>

        <div className="not-found-actions">
          <Link
            to="/products"
            className="not-found-btn primary"
          >
            {t.notFound.products}
          </Link>

          <Link
            to="/"
            className="not-found-btn ghost"
          >
            {t.notFound.home}
          </Link>
        </div>
      </div>
    </section>
  );
}

export default NotFound;
