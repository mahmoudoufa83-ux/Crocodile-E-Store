import "../styles/OrderSuccess.css";
import { Link, useLocation } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";
import { FaWhatsapp } from "react-icons/fa6";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";

type SuccessState = {
  orderId?: string;

  orderNumber?: number | null;
  items?: {
    id: string | number;
    name: string;
    quantity: number;
  }[];
  paymentMethod?: string;
  finalTotal?: number;
  shippingCost?: number;
  collectionFee?: number;
};

function OrderSuccess() {
  const { language } = useLanguage();
  const t = translations[language];
  const location = useLocation();
  const state = (location.state || {}) as SuccessState;

  const isInstapay = state.paymentMethod === "InstaPay";

  const receiptText = encodeURIComponent(
    language === "ar"
      ? "أهلاً، أنا عايز أبعت إيصال تحويل إنستا باي بتاع الأوردر."
      : "Hi, I want to send the InstaPay transfer receipt for my order."
  );

  return (
    <section className="success-page">
      <FaCheckCircle className="success-icon" />

      <h1>{t.success.title}</h1>

      <p>
        {t.success.thankYou}
        <br />
        {t.success.received}
      </p>

      {isInstapay && (
        <div className="instapay-box">
          <h2>{t.success.instapayTitle}</h2>

          <p>
            {t.success.instapayBody.replace(
              "{total}",
              (state.finalTotal ?? 0).toLocaleString()
            )}
          </p>

          <a
            className="receipt-whatsapp"
            href={`https://wa.me/201025864809?text=${receiptText}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaWhatsapp />
            {t.success.sendReceipt}
          </a>
        </div>
      )}

      {state.orderId && (
        <div className="instapay-box">
          <h2>{t.success.orderNumber}</h2>

          <p className="order-id">
            {state.orderNumber
              ? `#${state.orderNumber}`
              : state.orderId}
          </p>

          <Link
            to="/track"
            className="receipt-whatsapp"
          >
            {t.success.trackOrder}
          </Link>
        </div>
      )}

      {(state.items ?? []).length > 0 && (
        <div className="instapay-box">
          <h2>{t.success.rateTitle}</h2>

          <p>{t.success.rateBody}</p>

          <ul className="rate-list">
            {(state.items ?? []).map((item) => (
              <li key={item.id}>
                <Link to={`/product/${item.id}`}>
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {(state.shippingCost ?? 0) > 0 && (
        <div className="instapay-box">
          <h2>{t.checkout.orderSummary}</h2>

          <p>
            {t.checkout.shipping}:{" "}
            {(state.shippingCost ?? 0).toLocaleString()}{" "}
            {t.products.egp}
          </p>

          {(state.collectionFee ?? 0) > 0 && (
            <p>
              {t.checkout.collectionFee}:{" "}
              {(state.collectionFee ?? 0).toLocaleString()}{" "}
              {t.products.egp}
            </p>
          )}

          <p>
            {t.checkout.total}:{" "}
            {(state.finalTotal ?? 0).toLocaleString()}{" "}
            {t.products.egp}
          </p>
        </div>
      )}

      <Link to="/products" className="back-shop">
        {t.cart.continueShopping}
      </Link>
    </section>
  );
}

export default OrderSuccess;
