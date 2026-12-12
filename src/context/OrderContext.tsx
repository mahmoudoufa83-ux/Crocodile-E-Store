import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import axios from "axios";

import {
  addDoc,
  collection,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";

import { db } from "../firebase";

import { useAuth } from "./AuthContext";

import type {
  Order,
  OrderData,
} from "../types/Order";

type OrderContextType = {
  orders: Order[];

  loading: boolean;

  addOrder: (
    order: OrderData
  ) => Promise<string>;

  updateOrderStatus: (
    id: string,
    status: Order["status"]
  ) => Promise<void>;

  deleteOrder: (
    id: string
  ) => Promise<void>;

  refreshOrders: () => Promise<void>;
};

const OrderContext =
  createContext<OrderContextType | null>(
    null
  );

export function OrderProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    user,
    loading: authLoading,
  } = useAuth();

  const [orders, setOrders] =
    useState<Order[]>([]);

  const [loading, setLoading] =
    useState(true);

  /*
   * =========================
   * LOAD ORDERS
   * =========================
   *
   * Only Admin can read all
   * orders according to the
   * current Firestore rules.
   */

  useEffect(() => {
    if (authLoading) {
      return;
    }

    refreshOrders();
  }, [user, authLoading]);

  async function refreshOrders() {
    /*
     * Guests and normal users
     * must not query orders because
     * Firestore rules only allow
     * Admin to read them.
     */

    if (
      !user ||
      user.role !== "admin"
    ) {
      setOrders([]);

      setLoading(false);

      return;
    }

    try {
      setLoading(true);

      const q = query(
        collection(db, "orders"),
        orderBy("date", "desc")
      );

      const snapshot =
        await getDocs(q);

      const data =
        snapshot.docs.map(
          (document) => {
            const firestoreData =
              document.data();

            return {
              id: document.id,

              ...firestoreData,

              shippingCost:
                Number(
                  firestoreData.shippingCost ??
                    0
                ),

              collectionFee:
                Number(
                  firestoreData.collectionFee ??
                    0
                ),

              finalTotal:
                Number(
                  firestoreData.finalTotal ??
                    firestoreData.total ??
                    0
                ),
            } as Order;
          }
        );

      setOrders(data);
    } catch (error) {
      console.error(
        "Failed to load orders:",
        error
      );

      /*
       * لو قراءة الطلبات فشلت (كوتة أو
       * نت)، منمسحش الطلبات اللي ظاهرة
       * أصلاً: القايمة الفاضية كانت
       * بتخلي الأدمن يفتكر إن الطلبات
       * اتشالت.
       */
    } finally {
      setLoading(false);
    }
  }

  /*
   * =========================
   * ADD ORDER
   * =========================
   *
   * Works for:
   *
   * 1. Guest
   * 2. Normal User
   * 3. Admin
   *
   * الشحن بقى مسؤولية العميل بالكامل،
   * والمتجر لا يحصّل أي تكلفة شحن.
   * لذلك shippingCost دايماً صفر،
   * وfinalTotal = سعر المنتجات فقط.
   */

  async function addOrder(
    order: OrderData
  ): Promise<string> {
    try {
      /*
       * Products total.
       */

      const productsTotal =
        Number(order.total);

      /*
       * Shipping cost collected
       * with the order (per
       * governorate, from Admin
       * Settings).
       */

      const shippingCost =
        Number(
          order.shippingCost ?? 0
        );

      /*
       * Courier collection fee for
       * cash on delivery in governorates.
       */

      const collectionFee =
        Number(order.collectionFee ?? 0);

      /*
       * Final order total,
       * after coupon discount.
       */

      const finalTotal =
        Number(
          order.finalTotal ??
            productsTotal +
              shippingCost +
              collectionFee
        );

      /*
       * =========================
       * SAVE TO FIRESTORE
       * =========================
       */

      const orderRef = await addDoc(
        collection(db, "orders"),
        {
          ...order,

          /*
           * Logged-in customer UID.
           *
           * Guest = empty string.
           */

          userId:
            user?.uid ??
            order.userId ??
            "",

          /*
           * Products total.
           */

          total:
            productsTotal,

          /*
           * Shipping price.
           */

          shippingCost,

          /*
           * Collection fee (cash on delivery
           * in governorates).
           */

          collectionFee,

          /*
           * Final total.
           */

          finalTotal,

          date:
            new Date().toISOString(),

          status: "Pending",
        }
      );

      /*
       * =========================
       * SEND TO TELEGRAM
       * =========================
       */

      /*
       * إشعار تليجرام للطلب الجديد.
       * لو الإشعار فشل، الطلب نفسه
       * يفضل محفوظ والعميل مايشوفش خطأ.
       */

      try {
      await axios.post(
        "/api/send-order",
        {
          customerName:
            order.customerName,

          email:
            order.email,

          phone:
            order.phone,

          city:
            order.city,

          address:
            order.address,

          paymentMethod:
            order.paymentMethod,

          /*
           * رقم الأوردر عشان يظهر في
           * الإشعار ونقدر نوصله بسرعة.
           */

          orderId:
            orderRef.id,

          /*
           * Products total.
           */

          total:
            productsTotal,

          /*
           * Shipping price.
           */

          shippingCost,

          /*
           * Final total.
           */

          finalTotal,

          items:
            order.items.map(
              (item) => ({
                name:
                  item.name,

                quantity:
                  item.quantity,

                price:
                  item.price,
              })
            ),
        }
      );
      } catch (notifyError) {
        console.error(
          "Order notification failed",
          notifyError
        );
      }

      /*
       * =========================
       * ADMIN REFRESH
       * =========================
       */

      if (
        user?.role === "admin"
      ) {
        await refreshOrders();
      }

      console.log(
        "✅ Order Saved Successfully"
      );

      return orderRef.id;
    } catch (error) {
      console.error(
        "Order Error:",
        error
      );

      /*
       * Re-throw the error so
       * Checkout knows that the
       * order failed.
       */

      throw error;
    }
  }

  /*
   * =========================
   * UPDATE ORDER STATUS
   * =========================
   */

  async function updateOrderStatus(
    id: string,
    status: Order["status"]
  ) {
    if (
      !user ||
      user.role !== "admin"
    ) {
      console.error(
        "Only admin can update orders."
      );

      return;
    }

    try {
      await updateDoc(
        doc(db, "orders", id),
        {
          status,
        }
      );

      await refreshOrders();
    } catch (error) {
      console.error(
        "Failed to update order:",
        error
      );

      throw error;
    }
  }

  /*
   * =========================
   * DELETE ORDER
   * =========================
   */

  async function deleteOrder(
    id: string
  ) {
    if (
      !user ||
      user.role !== "admin"
    ) {
      console.error(
        "Only admin can delete orders."
      );

      return;
    }

    try {
      await deleteDoc(
        doc(db, "orders", id)
      );

      await refreshOrders();
    } catch (error) {
      console.error(
        "Failed to delete order:",
        error
      );

      throw error;
    }
  }

  return (
    <OrderContext.Provider
      value={{
        orders,

        loading,

        addOrder,

        updateOrderStatus,

        deleteOrder,

        refreshOrders,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context =
    useContext(OrderContext);

  if (!context) {
    throw new Error(
      "useOrders must be used inside OrderProvider"
    );
  }

  return context;
}