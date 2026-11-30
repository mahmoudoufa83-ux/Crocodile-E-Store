import "../styles/Checkout.css";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useCart } from "../context/CartContext";
import { useOrders } from "../context/OrderContext";
import { useAuth } from "../context/AuthContext";

import { FREE_SHIPPING_ACTIVE } from "../config/shipping";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";

function Checkout() {
  const { language, isArabic } = useLanguage();
  const t = translations[language];
  const navigate = useNavigate();

  const {
    cart,
    totalPrice,
    clearCart,
  } = useCart();

  const { addOrder } = useOrders();

  const { user } = useAuth();

  const [customerName, setCustomerName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [phone, setPhone] =
    useState("");

  const [city, setCity] =
    useState("");

  const [address, setAddress] =
    useState("");

  const [paymentMethod, setPaymentMethod] =
    useState("Cash On Delivery");

  const [placingOrder, setPlacingOrder] =
    useState(false);

  /*
   * =========================
   * SHIPPING
   * =========================
   *
   * الشحن بقى مسؤولية العميل بالكامل.
   * العميل بيختار شركة الشحن اللي يفضلها
   * ويدفعلها مباشرة وقت الاستلام.
   *
   * لذلك التكلفة النهائية = سعر المنتجات فقط.
   */

  const finalTotal = totalPrice;

  /*
   * =========================
   * PLACE ORDER
   * =========================
   */

  async function placeOrder() {
    if (placingOrder) return;

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    if (
      !customerName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !city.trim() ||
      !address.trim()
    ) {
      alert(
        "Please fill all billing details."
      );

      return;
    }

    try {
      setPlacingOrder(true);

      await addOrder({
        customerName:
          customerName.trim(),

        email:
          email.trim(),

        phone:
          phone.trim(),

        city:
          city.trim(),

        address:
          address.trim(),

        paymentMethod,

        items:
          cart,

        /*
         * Products total
         */
        total:
          totalPrice,

        /*
         * لا يوجد شحن يتم تحصيله من المتجر.
         * الشحن مسؤولية العميل مع شركة الشحن.
         */
        shippingCost: 0,

        /*
         * Final order total
         */
        finalTotal:
          finalTotal,

        userId:
          user?.uid ?? "",
      });

      /*
       * Clear cart only after
       * successful order creation.
       */

      clearCart();

      navigate(
        "/order-success"
      );

    } catch (error) {
      console.error(
        "Failed to place order:",
        error
      );

      alert(
        "Failed to place your order. Please try again."
      );

    } finally {
      setPlacingOrder(false);
    }
  }

  /*
   * =========================
   * RENDER
   * =========================
   */

  return (
    <section className="checkout-page">

      <div className="checkout-container">

        {/* =========================
            BILLING DETAILS
        ========================== */}

        <div className="checkout-form">

          <h2>
            {t.checkout.billingDetails}
          </h2>

          <input
            type="text"
            placeholder={t.checkout.name}
            value={customerName}
            onChange={(e) =>
              setCustomerName(
                e.target.value
              )
            }
            disabled={placingOrder}
            autoComplete="name"
          />

          <input
            type="email"
            placeholder={t.checkout.email}
            value={email}
            onChange={(e) =>
              setEmail(
                e.target.value
              )
            }
            disabled={placingOrder}
            autoComplete="email"
          />

          <input
            type="text"
            placeholder={t.checkout.phone}
            value={phone}
            onChange={(e) =>
              setPhone(
                e.target.value
              )
            }
            disabled={placingOrder}
            autoComplete="tel"
          />

          {/* =========================
              GOVERNORATE
          ========================== */}

          <select
            value={city}
            onChange={(e) =>
              setCity(
                e.target.value
              )
            }
            disabled={placingOrder}
          >
            <option value="">
              {t.checkout.selectGovernorate}
            </option>

            <option value="Cairo">
              {isArabic ? "القاهرة" : "Cairo"}
            </option>

            <option value="Giza">
              {isArabic ? "الجيزة" : "Giza"}
            </option>

            <option value="Alexandria">
              {isArabic ? "الإسكندرية" : "Alexandria"}
            </option>

            <option value="Qalyubia">
              {isArabic ? "القليوبية" : "Qalyubia"}
            </option>

            <option value="Dakahlia">
              {isArabic ? "الدقهلية" : "Dakahlia"}
            </option>

            <option value="Sharqia">
              {isArabic ? "الشرقية" : "Sharqia"}
            </option>

            <option value="Gharbia">
              {isArabic ? "الغربية" : "Gharbia"}
            </option>

            <option value="Monufia">
              {isArabic ? "المنوفية" : "Monufia"}
            </option>

            <option value="Beheira">
              {isArabic ? "البحيرة" : "Beheira"}
            </option>

            <option value="KafrElSheikh">
              {isArabic ? "كفر الشيخ" : "Kafr El Sheikh"}
            </option>

            <option value="Damietta">
              {isArabic ? "دمياط" : "Damietta"}
            </option>

            <option value="PortSaid">
              {isArabic ? "بورسعيد" : "Port Said"}
            </option>

            <option value="Ismailia">
              {isArabic ? "الإسماعيلية" : "Ismailia"}
            </option>

            <option value="Suez">
              {isArabic ? "السويس" : "Suez"}
            </option>

            <option value="NorthSinai">
              {isArabic ? "شمال سيناء" : "North Sinai"}
            </option>

            <option value="SouthSinai">
              {isArabic ? "جنوب سيناء" : "South Sinai"}
            </option>

            <option value="Fayoum">
              {isArabic ? "الفيوم" : "Fayoum"}
            </option>

            <option value="BeniSuef">
              {isArabic ? "بني سويف" : "Beni Suef"}
            </option>

            <option value="Minya">
              {isArabic ? "المنيا" : "Minya"}
            </option>

            <option value="Assiut">
              {isArabic ? "أسيوط" : "Assiut"}
            </option>

            <option value="Sohag">
              {isArabic ? "سوهاج" : "Sohag"}
            </option>

            <option value="Qena">
              {isArabic ? "قنا" : "Qena"}
            </option>

            <option value="Luxor">
              {isArabic ? "الأقصر" : "Luxor"}
            </option>

            <option value="Aswan">
              {isArabic ? "أسوان" : "Aswan"}
            </option>

            <option value="RedSea">
              {isArabic ? "البحر الأحمر" : "Red Sea"}
            </option>

            <option value="NewValley">
              {isArabic ? "الوادي الجديد" : "New Valley"}
            </option>

            <option value="Matrouh">
              {isArabic ? "مطروح" : "Matrouh"}
            </option>
          </select>

          <input
            type="text"
            placeholder={t.checkout.address}
            value={address}
            onChange={(e) =>
              setAddress(
                e.target.value
              )
            }
            disabled={placingOrder}
            autoComplete="street-address"
          />

          {/* =========================
              PAYMENT
          ========================== */}

          <select
            value={paymentMethod}
            onChange={(e) =>
              setPaymentMethod(
                e.target.value
              )
            }
            disabled={placingOrder}
          >
            <option>
              {t.checkout.cashOnDelivery}
            </option>

            <option>
              Credit Card
            </option>
          </select>

          {/* =========================
              SHIPPING NOTICE
          ========================== */}

          {FREE_SHIPPING_ACTIVE ? (
            <div
              style={{
                marginTop: "15px",
                padding: "15px",
                background:
                  "#eaf7ec",
                border:
                  "1px solid #1e7d32",
                borderRadius:
                  "10px",
                fontSize:
                  "14px",
                lineHeight:
                  "1.6",
                color:
                  "#1e7d32",
              }}
            >
              🚚 <strong>
                شحن مجاني:
              </strong>{" "}
              طلبك هيتوصلك مجانًا لفترة محدودة، على حساب Crocodile Print Solutions.
            </div>
          ) : (
            <div
              style={{
                marginTop: "15px",
                padding: "15px",
                background:
                  "#fff8e6",
                border:
                  "1px solid #f0d98c",
                borderRadius:
                  "10px",
                fontSize:
                  "14px",
                lineHeight:
                  "1.6",
              }}
            >
              <strong>
                {t.checkout.shippingNoteTitle}
              </strong>{" "}
              {t.checkout.shippingNote}
            </div>
          )}

          <button
            className="place-order"
            onClick={placeOrder}
            disabled={placingOrder}
          >
            {placingOrder
              ? t.checkout.placingOrder
              : t.checkout.placeOrder}
          </button>

        </div>

        {/* =========================
            ORDER SUMMARY
        ========================== */}

        <div className="checkout-summary">

          <h2>
            {t.checkout.orderSummary}
          </h2>

          {cart.map(
            (item) => (
              <div
                className="summary-item"
                key={String(
                  item.id
                )}
              >
                <span>
                  {item.name}
                </span>

                <span>
                  {item.quantity} ×{" "}
                  {item.price} {t.products.egp}
                </span>
              </div>
            )
          )}

          <hr />

          {/* =========================
              PRODUCTS TOTAL
          ========================== */}

          <div
            className="summary-total"
          >
            <h3>
              {t.checkout.products}
            </h3>

            <h3>
              {totalPrice.toLocaleString()}{" "}
              {t.products.egp}
            </h3>
          </div>

          {/* =========================
              SHIPPING NOTE
          ========================== */}

          <div
            className="summary-total"
            style={{
              fontSize: "13px",
              opacity: 0.8,
            }}
          >
            <h3
              style={{
                fontSize: "14px",
              }}
            >
              {t.checkout.shipping}
            </h3>

            <span>
              {FREE_SHIPPING_ACTIVE
                ? t.checkout.free
                : t.checkout.paidToCourier}
            </span>
          </div>

          <hr />

          {/* =========================
              FINAL TOTAL
          ========================== */}

          <div
            className="summary-total"
          >
            <h3>
              {t.checkout.total}
            </h3>

            <h3>
              {finalTotal.toLocaleString()}{" "}
              {t.products.egp}
            </h3>
          </div>

        </div>

      </div>

    </section>
  );
}

export default Checkout;