import type { CartItem } from "../context/CartContext";

export type OrderStatus =
  | "Pending"
  | "Processing"
  | "Delivered"
  | "Cancelled";

export interface Order {
  id: string;

  items: CartItem[];

  // Products total before shipping
  total: number;

  // Shipping cost
  shippingCost: number;

  // Courier collection fee for cash on delivery in governorates
  collectionFee?: number;

  // Final total including shipping
  finalTotal: number;

  date: string;

  status: OrderStatus;

  customerName: string;

  email: string;

  phone: string;

  city: string;

  address: string;

  paymentMethod: string;

  userId: string;

  /*
   * الإشعار على تليجرام: false يعني
   * لسه ما اتبعتش، وبيتحول true بعد
   * ما تليجرام يقبل الرسالة.
   */
  notified?: boolean;

  notifiedAt?: string;

  notifyError?: string | null;
}

export interface OrderData {
  customerName: string;

  email: string;

  phone: string;

  city: string;

  address: string;

  paymentMethod: string;

  items: CartItem[];

  // Products total before shipping
  total: number;

  // Shipping cost
  shippingCost: number;

  // Courier collection fee for cash on delivery in governorates
  collectionFee?: number;

  // Final total including shipping, after discount
  finalTotal: number;

  // Coupon discount (0 when no coupon applied)
  discount?: number;

  // Applied coupon code, if any
  couponCode?: string;

  userId: string;
}