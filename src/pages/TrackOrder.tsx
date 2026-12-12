/*
 * =========================
 * TRACK ORDER
 * =========================
 *
 * العميل بيدوّر برقم الطلب القصير
 * (#1001) أو بالـ id القديم الطويل.
 * البحث بيتم على السيرفر
 * (/api/track-order) عشان بيانات
 * العميل (التليفون والعنوان) ما
 * تنزلش للمتصفح.
 *
 * تحت البحث: طلبات الجهاز ده زي
 * الأول، للناس اللي بتطلب من غير
 * حساب.
 */

import { useState } from "react";

import { Link } from "react-router-dom";

import { useStore } from "../context/StoreContext";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";

import { readLocalOrders } from "../utils/localOrders";

import "../styles/TrackOrder.css";

type CardItem = {
  id?: string | number;
  name: string;
  quantity: number;
  price: number;
  image?: string;
};

type CardOrder = {
  key: string;
  orderNumber: number | null;
  shortId: string;
  date: string;
  status?: string;
  items: CardItem[];
  total: number;
  shippingCost: number;
  collectionFee: number;
  finalTotal: number;
  paymentMethod: string;
};

const STATUS_TONES: Record<string, string> = {
  Pending: "pending",
  Processing: "processing",
  Delivered: "delivered",
  Cancelled: "cancelled",
};

function TrackOrder() {
  const { language, isArabic } = useLanguage();
  const t = translations[language];

  const { settings } = useStore();

  const [query, setQuery] = useState("");
  const [result, setResult] = useState<CardOrder | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const localOrders = readLocalOrders();

  const phone = (settings.whatsapp || "").replace(
    /\D/g,
    ""
  );

  function statusLabel(status?: string): string {
    if (!status) return "";

    switch (status) {
      case "Processing":
        return isArabic ? "تم الشحن" : "Shipped";

      case "Delivered":
        return isArabic ? "تم التسليم" : "Delivered";

      case "Cancelled":
        return isArabic ? "ملغي" : "Cancelled";

      default:
        return isArabic
          ? "قيد المراجعة"
          : "Under review";
    }
  }

  async function search(
    event: React.FormEvent
  ) {
    event.preventDefault();

    const value = query.trim();

    if (!value) return;

    setSearching(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        `/api/track-order?q=${encodeURIComponent(
          value
        )}`
      );

      if (response.status === 404) {
        setError(t.track.lookupNotFound);
        return;
      }

      const data = await response.json();

      if (!response.ok || !data?.order) {
        setError(t.track.lookupError);
        return;
      }

      const order = data.order;

      setResult({
        key: order.id,
        orderNumber: order.orderNumber ?? null,
        shortId: String(order.id ?? "").slice(0, 6),
        date: order.date ?? "",
        status: order.status ?? "Pending",
        items: Array.isArray(order.items)
          ? order.items
          : [],
        total: Number(order.total ?? 0),
        shippingCost: Number(
          order.shippingCost ?? 0
        ),
        collectionFee: Number(
          order.collectionFee ?? 0
        ),
        finalTotal: Number(order.finalTotal ?? 0),
        paymentMethod: order.paymentMethod ?? "",
      });
    } catch {
      setError(t.track.lookupError);
    } finally {
      setSearching(false);
    }
  }

  function card(order: CardOrder) {
    const label = order.orderNumber
      ? `#${order.orderNumber}`
      : order.shortId;

    const message = encodeURIComponent(
      isArabic
        ? `أهلاً، عايز أعرف حالة الطلب رقم ${label}`
        : `Hello, I would like to check the status of order ${label}`
    );

    const waLink = phone
      ? `https://wa.me/${phone}?text=${message}`
      : "";

    return (
      <article className="track-card" key={order.key}>
        <header className="track-card-top">
          <div>
            <h2 className="track-number">
              {order.orderNumber
                ? `${t.track.orderNumber} #${order.orderNumber}`
                : t.track.preparingNumber}
            </h2>

            {order.date && (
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
            )}
          </div>

          {order.status && (
            <span
              className={`track-chip ${
                STATUS_TONES[order.status] ??
                "pending"
              }`}
            >
              {statusLabel(order.status)}
            </span>
          )}
        </header>

        <ul className="track-items">
          {order.items.map((item, index) => (
            <li key={`${order.key}-${index}`}>
              {item.image ? (
                <img
                  src={item.image}
                  alt=""
                  loading="lazy"
                />
              ) : (
                <span className="track-thumb" />
              )}

              <div className="track-item-text">
                {item.id ? (
                  <Link to={`/product/${item.id}`}>
                    {item.name}
                  </Link>
                ) : (
                  <span>{item.name}</span>
                )}

                <span className="track-item-line">
                  {item.quantity} ×{" "}
                  {item.price.toLocaleString()}{" "}
                  {t.products.egp}
                </span>
              </div>
            </li>
          ))}
        </ul>

        <div className="track-money">
          <div>
            <span>{t.track.total}</span>
            <span>
              {order.total.toLocaleString()}{" "}
              {t.products.egp}
            </span>
          </div>

          {order.shippingCost > 0 && (
            <div>
              <span>{t.track.shipping}</span>
              <span>
                {order.shippingCost.toLocaleString()}{" "}
                {t.products.egp}
              </span>
            </div>
          )}

          {order.collectionFee > 0 && (
            <div>
              <span>{t.track.collectionFee}</span>
              <span>
                {order.collectionFee.toLocaleString()}{" "}
                {t.products.egp}
              </span>
            </div>
          )}

          <div className="track-collect">
            <span>{t.track.collect}</span>
            <strong>
              {order.finalTotal.toLocaleString()}{" "}
              {t.products.egp}
            </strong>
          </div>
        </div>

        {waLink && (
          <a
            className="track-action"
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.track.whatsapp}
          </a>
        )}
      </article>
    );
  }

  return (
    <section className="track-page">
      <div className="track-container">
        <h1>{t.track.title}</h1>

        <p className="track-subtitle">
          {t.track.subtitle}
        </p>

        <form
          className="track-search"
          onSubmit={search}
        >
          <input
            type="search"
            inputMode="text"
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
            placeholder={t.track.lookupPlaceholder}
            aria-label={t.track.lookupPlaceholder}
          />

          <button
            type="submit"
            disabled={searching || !query.trim()}
          >
            {searching
              ? t.track.lookupSearching
              : t.track.lookupButton}
          </button>
        </form>

        {error && (
          <p className="track-error">{error}</p>
        )}

        {result && (
          <div className="track-list">
            {card(result)}
          </div>
        )}

        {localOrders.length > 0 && (
          <>
            <h2 className="track-section">
              {t.track.localTitle}
            </h2>

            <div className="track-list">
              {localOrders.map((order) =>
                card({
                  key: order.id,
                  orderNumber:
                    order.orderNumber ?? null,
                  shortId: String(order.id).slice(
                    0,
                    6
                  ),
                  date: order.date,
                  items: order.items,
                  total: order.total,
                  shippingCost: 0,
                  collectionFee: 0,
                  finalTotal: order.total,
                  paymentMethod:
                    order.paymentMethod,
                })
              )}
            </div>
          </>
        )}

        {localOrders.length === 0 && !result && (
          <div className="track-empty">
            <p>{t.track.empty}</p>

            <Link
              to="/products"
              className="track-btn"
            >
              {t.track.shop}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default TrackOrder;
