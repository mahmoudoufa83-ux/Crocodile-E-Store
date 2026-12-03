/*
 * =========================
 * SHIPPING + COLLECTION
 * =========================
 *
 * Shipping per governorate comes from
 * Admin Settings (settings/site).
 *
 * Cash on delivery: the courier charges
 * a fixed collection fee on top of the
 * shipping cost, so a governorate order
 * paid in cash costs shipping + collection.
 *
 * Cairo and Giza keep their own shipping
 * price and no collection fee.
 */

export const COD_COLLECTION_FEE = 130;

/*
 * The two cities priced locally.
 * Everything else is treated as a
 * governorate order.
 */

export const LOCAL_CITIES = ["Cairo", "Giza"];

export function isLocalCity(city: string): boolean {
  return LOCAL_CITIES.includes((city || "").trim());
}

/*
 * Collection fee charged by the courier
 * when the customer pays cash on delivery
 * in a governorate.
 */

export function collectionFeeFor(
  city: string,
  paymentMethod: string
): number {
  if (!city) return 0;

  if (paymentMethod !== "Cash On Delivery") return 0;

  if (isLocalCity(city)) return 0;

  return COD_COLLECTION_FEE;
}
