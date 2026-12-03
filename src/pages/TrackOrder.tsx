import { Link } from "react-router-dom";

import { useStore } from "../context/StoreContext";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";

import { readLocalOrders } from "../utils/localOrders";

import "../styles/TrackOrder.css";

function TrackOrder() {
  const { language, isArabic } = useLanguage();
  const t = translations[language];

  const { settings } = useStore();

  const orders = readLocalOrders();

  const phone = (settings.whatsapp || "")
    .replace(/\D/g, "");

  return (
    <section className="track-page">
      <div className="track-container">
        <h1>{t.track.title}</h1>

        <p className="track-subtitle">
          {t.track.subtitle}
        </p>

        {orders.length === 0 ? (
          <div className="track-empty">
            <p>{t.track.empty}</p>

            <Link to="/products" className="track-btn">
              {t.track.shop}
            </Link>
          </div>
        ) : (
          <div className="track-list">
            {orders.map((order) => {
              const message = encodeURIComponent(
                isArabic
                  ? `أهلاً، عايز أعرف حالة الطلب رقم ${order.id}`
                  : `Hello, I would like to check the status of order ${order.id}`
              );

              const waLink = phone
                ? `https://wa.me/${phone}?text=${message}`
                : "";

              return (
                <article
                  className="track-card"
                  key={order.id}
                >
                  <header>
                    <div>
                      <span className="track-label">
                        {t.track.orderNumber}
                      </span>

                      <strong className="track-id">
                        {order.id}
                      </strong>
                    </div>

                    <span className="track-date">
                      {new Date(
                        order.date
                      ).toLocaleDateString(
                        isArabic ? "ar-EG" : "en-GB",
                        {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        }
                      )}
                    </span>
                  </header>

                  <ul className="track-items">
                    {order.items.map((item) => (
                      <li key={item.id}>
                        <Link to={`/product/${item.id}`}>
                          {item.name}
                        </Link>

                        <span>
                          {item.quantity} ×{" "}
                          {item.price.toLocaleString()}{" "}
                          {t.products.egp}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="track-totals">
                    <span>
                      {t.track.payment}:{" "}
                      {order.paymentMethod === "InstaPay"
                        ? t.checkout.instapay
                        : t.checkout.cashOnDelivery}
                    </span>

                    <strong>
                      {t.track.total}:{" "}
                      {order.total.toLocaleString()}{" "}
                      {t.products.egp}
                    </strong>
                  </div>

                  <p className="track-note">
                    {t.track.statusNote}
                  </p>

                  {waLink && (
                    <a
                      className="track-btn whatsapp"
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t.track.whatsapp}
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default TrackOrder;
