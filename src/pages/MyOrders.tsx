import "../styles/MyOrders.css";

import { useAuth } from "../context/AuthContext";
import { useOrders } from "../context/OrderContext";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";

function MyOrders() {
  const { language } = useLanguage();
  const t = translations[language];
  const { user } = useAuth();

  const {
    orders,
    loading,
  } = useOrders();

  /*
   * =========================
   * NOT ADMIN
   * =========================
   */

  if (!user || user.role !== "admin") {
    return (
      <section className="orders-page">
        <div className="empty-orders">
          <h2>
            {t.orders.adminOnly}
          </h2>

          <p>
            {t.orders.adminOnlyMessage}
          </p>
        </div>
      </section>
    );
  }

  /*
   * =========================
   * LOADING
   * =========================
   */

  if (loading) {
    return (
      <section className="orders-page">
        <div className="empty-orders">
          <h2>
            {t.orders.loading}
          </h2>
        </div>
      </section>
    );
  }

  return (
    <section className="orders-page">

      <div className="section-title">

        <span>
          {t.orders.allOrdersSpan}
        </span>

        <h2>
          {t.orders.history}
        </h2>

      </div>

      {orders.length === 0 ? (
        <div className="empty-orders">

          <h2>
            {t.orders.noOrdersYet}
          </h2>

          <p>
            {t.orders.noOrdersMessage}
          </p>

        </div>
      ) : (
        orders.map((order) => (

          <div
            className="order-card"
            key={order.id}
          >

            {/* =========================
                ORDER HEADER
            ========================== */}

            <div className="order-header">

              <h3>
                {t.orders.orderNumber}{order.id}
              </h3>

              <span className="status">
                {order.status}
              </span>

            </div>

            {/* =========================
                CUSTOMER INFORMATION
            ========================== */}

            <p>
              {t.orders.customer} :{" "}
              {order.customerName}
            </p>

            <p>
              {t.auth.email} :{" "}
              {order.email}
            </p>

            <p>
              {t.checkout.phone} :{" "}
              {order.phone}
            </p>

            <p>
              {t.checkout.city} :{" "}
              {order.city}
            </p>

            <p>
              {t.checkout.address} :{" "}
              {order.address}
            </p>

            <p>
              {t.checkout.paymentMethod} :{" "}
              {order.paymentMethod}
            </p>

            <p>
              {t.orders.date} :{" "}
              {new Date(
                order.date
              ).toLocaleString()}
            </p>

            <p>
              {t.orders.total} :{" "}
              {order.total.toLocaleString()}{" "}
              {t.products.egp}
            </p>

            <hr />

            {/* =========================
                ITEMS
            ========================== */}

            {order.items.map(
              (item) => (

                <div
                  className="order-item"
                  key={String(
                    item.id
                  )}
                >

                  <span>
                    {item.name}
                  </span>

                  <span>
                    x{item.quantity}
                  </span>

                </div>

              )
            )}

          </div>

        ))
      )}

    </section>
  );
}

export default MyOrders;