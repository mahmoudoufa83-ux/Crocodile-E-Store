import "../styles/OrderSuccess.css";
import { Link } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";

function OrderSuccess() {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <section className="success-page">
      <FaCheckCircle className="success-icon" />

      <h1>{t.success.title}</h1>

      <p>
        {t.success.thankYou}
        <br />
        {t.success.received}
      </p>

      <Link to="/products" className="back-shop">
        {t.cart.continueShopping}
      </Link>
    </section>
  );
}

export default OrderSuccess;
