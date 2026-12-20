import "../styles/Checkout.css";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaWhatsapp } from "react-icons/fa";

import { useCart } from "../context/CartContext";
import { useOrders } from "../context/OrderContext";
import { useAuth } from "../context/AuthContext";

import {
  doc,
  getDoc,
  runTransaction,
} from "firebase/firestore";
import { db } from "../firebase";

import { useStore } from "../context/StoreContext";
import { useLanguage } from "../context/LanguageContext";
import {
  COD_COLLECTION_FEE,
  collectionFeeFor,
  isLocalCity,
} from "../lib/shipping";
import { translations } from "../translations";
import { saveLocalOrder } from "../utils/localOrders";

function Checkout() {
  const { language, isArabic } = useLanguage();
  const t = translations[language];
  const { settings } = useStore();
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

  const [orderFailed, setOrderFailed] =
    useState(false);

  const [placingOrder, setPlacingOrder] =
    useState(false);

  const [couponInput, setCouponInput] =
    useState("");

  const [appliedCoupon, setAppliedCoupon] =
    useState<{
      code: string;
      discount: number;
    } | null>(null);

  const [couponUsedUp, setCouponUsedUp] =
    useState(false);

  const [couponBelowMin, setCouponBelowMin] =
    useState(false);

  const [couponMinOrder, setCouponMinOrder] =
    useState(0);

  const [couponError, setCouponError] =
    useState(false);

  const [checkingCoupon, setCheckingCoupon] =
    useState(false);

  /*
   * =========================
   * SHIPPING
   * =========================
   *
   * Cost per governorate from
   * store settings (Admin Settings),
   * collected with the order total.
   */
  const shippingCost =
    city && settings.shippingRates
      ? ((settings.shippingRates as Record<string, number>)[city] ?? 0)
      : 0;

  /*
   * Cash on delivery in a governorate
   * adds the courier's collection fee
   * on top of the shipping cost.
   */
  const collectionFee = collectionFeeFor(
    city,
    paymentMethod
  );

  const discount = appliedCoupon?.discount ?? 0;

  const finalTotal = Math.max(
    0,
    totalPrice +
      shippingCost +
      collectionFee -
      discount
  );

  /*
   * =========================
   * COUPON
   * =========================
   * Codes live in the Firestore
   * "coupons" collection; the doc id
   * is the uppercased code and it
   * holds { active, type, value }.
   */
  async function applyCoupon() {
    const code = couponInput
      .trim()
      .toUpperCase();

    if (!code || checkingCoupon) return;

    try {
      setCheckingCoupon(true);
      setCouponError(false);
      setCouponUsedUp(false);
      setCouponBelowMin(false);

      const snap = await getDoc(
        doc(db, "coupons", code)
      );

      const data = snap.data();

      if (!snap.exists() || !data?.active) {
        setAppliedCoupon(null);
        setCouponError(true);
        return;
      }

      const minOrder = Number(data.minOrder ?? 0);

      if (minOrder > 0 && totalPrice < minOrder) {
        setAppliedCoupon(null);
        setCouponMinOrder(minOrder);
        setCouponBelowMin(true);
        setCouponError(true);
        return;
      }

      const maxUses = Number(data.maxUses ?? 0);

      const uses = Number(data.uses ?? 0);

      if (maxUses > 0 && uses >= maxUses) {
        setAppliedCoupon(null);
        setCouponUsedUp(true);
        setCouponError(true);
        return;
      }

      const value = Number(data.value) || 0;

      const amount =
        data.type === "percent"
          ? Math.round(
              (totalPrice * value) / 100
            )
          : Math.min(value, totalPrice);

      if (amount <= 0) {
        setAppliedCoupon(null);
        setCouponError(true);
        return;
      }

      setAppliedCoupon({ code, discount: amount });
    } catch (error) {
      console.error("Coupon check failed", error);
      setAppliedCoupon(null);
      setCouponError(true);
    } finally {
      setCheckingCoupon(false);
    }
  }

  /*
   * =========================
   * PLACE ORDER
   * =========================
   */

  async function placeOrder() {
    if (placingOrder) return;

    if (cart.length === 0) {
      alert(t.cart.empty);
      return;
    }

    if (
      !customerName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !city.trim() ||
      !address.trim()
    ) {
      alert(t.checkout.fillAllDetails);

      return;
    }

    try {
      setPlacingOrder(true);

      setOrderFailed(false);

      /*
       * كل كود خصم له حد أقصى للاستخدام،
       * وبيتسجل مرة واحدة وقت تنفيذ الطلب.
       */
      if (appliedCoupon) {
        await runTransaction(
          db,
          async (transaction) => {
            const couponRef = doc(
              db,
              "coupons",
              appliedCoupon.code
            );

            const snap =
              await transaction.get(couponRef);

            const data = snap.data();

            const maxUses = Number(
              data?.maxUses ?? 0
            );

            const uses = Number(
              data?.uses ?? 0
            );

            const minOrder = Number(
              data?.minOrder ?? 0
            );

            if (
              !snap.exists() ||
              !data?.active ||
              (maxUses > 0 && uses >= maxUses)
            ) {
              throw new Error(
                "coupon_unavailable"
              );
            }

            if (
              minOrder > 0 &&
              totalPrice < minOrder
            ) {
              throw new Error(
                "coupon_min_order"
              );
            }

            transaction.update(couponRef, {
              uses: uses + 1,
            });
          }
        );
      }

      const { id: orderId, orderNumber } =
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
         * Shipping cost by governorate,
         * collected with the order total.
         */
        shippingCost:
          shippingCost,

        /*
         * Collection fee charged by the
         * courier for cash on delivery
         * in governorates.
         */
        collectionFee:
          collectionFee,

        /*
         * Final order total
         */
        finalTotal:
          finalTotal,

        discount:
          discount,

        couponCode:
          appliedCoupon?.code ?? "",

        userId:
          user?.uid ?? "",
      });

      /*
       * Clear cart only after
       * successful order creation.
       */

      /*
       * بنحفظ ملخص الطلب على الجهاز
       * عشان الزائر يقدر يشوف رقم
       * الطلب بعد كده من صفحة
       * "تتبع الطلب" من غير حساب.
       */

      const orderItems = cart.map((item) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        image: item.image,
      }));

      saveLocalOrder({
        id: orderId,
        orderNumber,
        date: new Date().toISOString(),
        total: finalTotal,
        paymentMethod,
        city,
        items: orderItems,
      });

      clearCart();

      navigate("/order-success", {
        state: {
          orderId,
          orderNumber,
          paymentMethod,
          finalTotal,
          shippingCost,
          collectionFee,
          items: orderItems.map((item) => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
          })),
        },
      });

    } catch (error) {
      console.error(
        "Failed to place order:",
        error
      );

      const usedUp =
        error instanceof Error &&
        error.message === "coupon_unavailable";

      const belowMin =
        error instanceof Error &&
        error.message === "coupon_min_order";

      if (belowMin) {
        setAppliedCoupon(null);
        setCouponBelowMin(true);
        setCouponError(true);
        setPlacingOrder(false);
        return;
      }

      if (usedUp) {
        setAppliedCoupon(null);
        setCouponUsedUp(true);
        setCouponError(true);
        setPlacingOrder(false);
        return;
      }

      setOrderFailed(true);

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

          {/*
           * على الموبايل الشريط السفلي مش بيظهر
           * في الشيك أوت، فأزرار التواصل العائمة
           * اتشالت. الرابط ده بديل صغير ثابت
           * في أول الفورم عشان العميل يلاقي حد
           * يكلمه وهو بيطلب.
           */}

          <a
            className="checkout-wa-help"
            href={`https://wa.me/${(
              settings.whatsapp || "201025864809"
            ).replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaWhatsapp />

            {t.products.catalogWhatsapp}
          </a>

          <label
            className="field-label"
            htmlFor="checkout-name"
          >
            {t.checkout.name}
          </label>

          <input
            id="checkout-name"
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

          <label
            className="field-label"
            htmlFor="checkout-email"
          >
            {t.checkout.email}
          </label>

          <input
            id="checkout-email"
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

          <label
            className="field-label"
            htmlFor="checkout-phone"
          >
            {t.checkout.phone}
          </label>

          <input
            id="checkout-phone"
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

          <label
            className="field-label"
            htmlFor="checkout-city"
          >
            {t.checkout.selectGovernorate}
          </label>

          <select
            id="checkout-city"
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

          <label
            className="field-label"
            htmlFor="checkout-address"
          >
            {t.checkout.address}
          </label>

          <input
            id="checkout-address"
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

          <label
            className="field-label"
            htmlFor="checkout-payment"
          >
            {t.checkout.paymentMethod}
          </label>

          <select
            id="checkout-payment"
            value={paymentMethod}
            onChange={(e) =>
              setPaymentMethod(
                e.target.value
              )
            }
            disabled={placingOrder}
          >
            <option value="Cash On Delivery">
              {t.checkout.cashOnDelivery}
            </option>

            <option value="InstaPay">
              {t.checkout.instapay}
            </option>
          </select>

          {paymentMethod === "Cash On Delivery" &&
            collectionFee > 0 && (
              <div className="instapay-note">
                {t.checkout.collectionFeeNote.replace(
                  "{fee}",
                  COD_COLLECTION_FEE.toLocaleString()
                )}
              </div>
            )}

          {paymentMethod === "InstaPay" && (
            <div className="instapay-note">
              {t.checkout.instapayNote}
            </div>
          )}

          {paymentMethod === "InstaPay" &&
            city &&
            !isLocalCity(city) && (
              <div className="instapay-note">
                {t.checkout.instapaySaving.replace(
                  "{fee}",
                  COD_COLLECTION_FEE.toLocaleString()
                )}
              </div>
            )}

          {orderFailed && (
            <div className="order-failed">
              <p>{t.checkout.orderFailed}</p>

              <a
                href={`https://wa.me/${(
                  settings.whatsapp || ""
                ).replace(/\D/g, "")}?text=${encodeURIComponent(
                  t.checkout.orderFailedWhatsapp
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.checkout.orderFailedButton}
              </a>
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
                  {Number(item.price).toLocaleString()}{" "}
                  {t.products.egp}
                </span>
              </div>
            )
          )}

          <div className="coupon-row">
            <input
              type="text"
              placeholder={t.checkout.couponCode}
              value={couponInput}
              onChange={(e) => {
                setCouponInput(e.target.value);
                setCouponError(false);
              }}
              disabled={placingOrder}
            />

            <button
              type="button"
              className="coupon-apply"
              onClick={applyCoupon}
              disabled={
                placingOrder ||
                checkingCoupon ||
                !couponInput.trim()
              }
            >
              {t.checkout.applyCoupon}
            </button>
          </div>

          {couponError && (
            <p className="coupon-msg error">
              {couponBelowMin
                ? t.checkout.couponMinOrder.replace(
                    "{amount}",
                    String(couponMinOrder)
                  )
                : couponUsedUp
                ? t.checkout.couponUsed
                : t.checkout.couponInvalid}
            </p>
          )}

          {appliedCoupon && (
            <p className="coupon-msg success">
              {t.checkout.couponApplied}:{" "}
              {appliedCoupon.code}
            </p>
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
              {city
                ? `${shippingCost.toLocaleString()} ${t.products.egp}`
                : t.checkout.selectForShipping}
            </span>
          </div>

          {collectionFee > 0 && (
            <div
              className="summary-total"
              style={{
                fontSize: "13px",
                opacity: 0.85,
              }}
            >
              <h3 style={{ fontSize: "14px" }}>
                {t.checkout.collectionFee}
              </h3>

              <span>
                {collectionFee.toLocaleString()}{" "}
                {t.products.egp}
              </span>
            </div>
          )}

          {discount > 0 && (
            <div
              className="summary-total"
              style={{
                fontSize: "13px",
                color: "#15803d",
              }}
            >
              <h3 style={{ fontSize: "14px" }}>
                {t.checkout.discount}
              </h3>

              <span>
                -{discount.toLocaleString()}{" "}
                {t.products.egp}
              </span>
            </div>
          )}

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