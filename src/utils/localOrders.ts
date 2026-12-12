/*
 * =========================
 * LOCAL ORDER HISTORY
 * =========================
 *
 * الزائر اللي بيطلب من غير حساب
 * مش عنده صفحة "طلباتي"، فبنحفظ
 * ملخص آخر طلباته على الجهاز ده
 * عشان يقدر يرجع يشوف رقم الطلب
 * وإجماليه في أي وقت.
 */

export type LocalOrderItem = {
  id: string | number;
  name: string;
  quantity: number;
  price: number;
  image?: string;
};

export type LocalOrder = {
  id: string;

  /* الرقم القصير اللي العميل بيشوفه */
  orderNumber?: number | null;

  date: string;
  total: number;
  paymentMethod: string;
  city: string;
  items: LocalOrderItem[];
};

const STORAGE_KEY = "crocodile-my-orders-v1";

const MAX_ORDERS = 20;

export function readLocalOrders(): LocalOrder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) return [];

    const parsed = JSON.parse(raw);

    return Array.isArray(parsed)
      ? (parsed as LocalOrder[])
      : [];
  } catch {
    return [];
  }
}

export function saveLocalOrder(order: LocalOrder) {
  try {
    const orders = readLocalOrders().filter(
      (item) => item.id !== order.id
    );

    orders.unshift(order);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(orders.slice(0, MAX_ORDERS))
    );
  } catch {
    /* التخزين مش متاح - مش مشكلة */
  }
}
