import "../styles/AdminProducts.css";

import { useEffect, useRef } from "react";

import axios from "axios";

import { auth } from "../firebase";

import { useOrders } from "../context/OrderContext";

function AdminOrders() {

  const {
    orders,
    loading,
    updateOrderStatus,
    deleteOrder,
    refreshOrders,
  } = useOrders();

  const swept = useRef(false);

  /*
   * لو فيه أوردر ما اتبعتش على تليجرام
   * (الشيك أوت قفل قبل الإرسال مثلًا)،
   * بنجرّب تاني أول ما الأدمن يفتح
   * الصفحة بدل ما نستنى الـ cron.
   */
  useEffect(() => {
    if (swept.current) return;

    swept.current = true;

    let cancelled = false;

    async function sweep() {
      try {
        const user = auth.currentUser;

        if (!user) return;

        const token = await user.getIdToken();

        const result = await axios.post(
          "/api/sweep-orders",
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            timeout: 20000,
          }
        );

        if (
          !cancelled &&
          (result.data?.sent ?? 0) > 0
        ) {
          await refreshOrders();
        }
      } catch {
        /* الفحص بيفشل بصمت، مش مشكلة */
      }
    }

    sweep();

    return () => {
      cancelled = true;
    };
  }, [refreshOrders]);

  return (

    <section className="admin-products">

      <div className="admin-header">

        <h1>Orders Management</h1>

        <p>Manage Customer Orders</p>

      </div>

      {/* Mobile View */}

      <div className="mobile-orders">

        {loading && orders.length === 0 ? (

          <div className="empty-orders">

            <h3>Loading orders…</h3>

          </div>

        ) : orders.length === 0 ? (

          <div className="empty-orders">

            <h3>No Orders Found</h3>

          </div>

        ) : (

          orders.map((order) => (

            <div
              className="mobile-order-card"
              key={order.id}
            >

              <h3>

                Order #{order.id}

              </h3>

              <p>

                <strong>Date:</strong>{" "}
                {order.date}

              </p>

              <p>

                <strong>Total:</strong>{" "}
                {(order.finalTotal ?? order.total).toLocaleString()} EGP

              </p>

              {((order.shippingCost ?? 0) > 0 ||
                (order.collectionFee ?? 0) > 0) && (
                <p>

                  <strong>Shipping:</strong>{" "}
                  {(order.shippingCost ?? 0).toLocaleString()} EGP
                  {(order.collectionFee ?? 0) > 0 && (
                    <>
                      {" · "}
                      <strong>Collection fee:</strong>{" "}
                      {(order.collectionFee ?? 0).toLocaleString()} EGP
                    </>
                  )}
                  {" · "}
                  <strong>Paid on delivery:</strong>{" "}
                  {(order.finalTotal ?? 0).toLocaleString()} EGP

                </p>
              )}

              <p>

                <strong>Status:</strong>{" "}
                {order.status}

              </p>

              {order.notified === false && (
                <p
                  style={{
                    color: "#b42318",
                    fontWeight: 600,
                  }}
                >
                  ⚠️ الإشعار ما وصلش على تليجرام
                </p>
              )}

              <p>

                <strong>Items:</strong>{" "}
                {order.items.length}

              </p>

              <div className="mobile-order-actions">

                <button
                  onClick={() =>
                    updateOrderStatus(
                      order.id,
                      "Pending"
                    )
                  }
                >
                  Pending
                </button>

                <button
                  onClick={() =>
                    updateOrderStatus(
                      order.id,
                      "Processing"
                    )
                  }
                >
                  Processing
                </button>

                <button
                  onClick={() =>
                    updateOrderStatus(
                      order.id,
                      "Delivered"
                    )
                  }
                >
                  Delivered
                </button>

                <button
                  onClick={() =>
                    updateOrderStatus(
                      order.id,
                      "Cancelled"
                    )
                  }
                >
                  Cancelled
                </button>

                <button
                  onClick={() => {

                    const confirmDelete =
                      window.confirm(
                        "Are you sure you want to delete this order?"
                      );

                    if (confirmDelete) {

                      deleteOrder(order.id);

                    }

                  }}
                >
                  Delete
                </button>

              </div>

            </div>

          ))

        )}

      </div>

      {/* Desktop Table */}

      <table className="products-table desktop-table">

        <thead>

          <tr>

            <th>ID</th>

            <th>Date</th>

            <th>Total</th>

            <th>Status</th>

            <th>Items</th>

            <th>Actions</th>

          </tr>

        </thead>

        <tbody>

          {orders.length === 0 ? (

            <tr>

              <td
                colSpan={6}
                style={{ textAlign: "center" }}
              >

                {loading
                  ? "Loading orders…"
                  : "No Orders Found"}

              </td>

            </tr>

          ) : (            orders.map((order) => (

              <tr key={order.id}>

                <td>#{order.id}</td>

                <td>{order.date}</td>

                <td>

                  {(order.finalTotal ?? order.total).toLocaleString()} EGP

                </td>

                <td>

                  {order.status}

                  {order.notified === false && (
                    <span
                      title="الإشعار ما وصلش على تليجرام"
                      style={{
                        display: "inline-block",
                        marginInlineStart: "6px",
                        color: "#b42318",
                        fontWeight: 600,
                      }}
                    >
                      ⚠️
                    </span>
                  )}

                </td>

                <td>

                  {order.items.length}

                </td>

                <td
                  style={{
                    display: "flex",
                    gap: "8px",
                    flexWrap: "wrap",
                  }}
                >

                  <button
                    onClick={() =>
                      updateOrderStatus(
                        order.id,
                        "Pending"
                      )
                    }
                  >

                    Pending

                  </button>

                  <button
                    onClick={() =>
                      updateOrderStatus(
                        order.id,
                        "Processing"
                      )
                    }
                  >

                    Processing

                  </button>

                  <button
                    onClick={() =>
                      updateOrderStatus(
                        order.id,
                        "Delivered"
                      )
                    }
                  >

                    Delivered

                  </button>

                  <button
                    onClick={() =>
                      updateOrderStatus(
                        order.id,
                        "Cancelled"
                      )
                    }
                  >

                    Cancelled

                  </button>

                  <button
                    onClick={() => {

                      const confirmDelete =
                        window.confirm(
                          "Are you sure you want to delete this order?"
                        );

                      if (confirmDelete) {

                        deleteOrder(order.id);

                      }

                    }}
                  >

                    Delete

                  </button>

                </td>

              </tr>

            ))

          )}

        </tbody>

      </table>

    </section>

  );

}

export default AdminOrders;