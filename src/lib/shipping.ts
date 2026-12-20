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
 * Cairo is the only city delivered by the
 * shop's own couriers, so it is the only
 * one with no collection fee. Giza goes
 * with the shipping company like the rest
 * of the governorates.
 */

export const COD_COLLECTION_FEE = 130;

/*
 * Cairo only. Giza ships with the
 * governorates, so cash on delivery there
 * carries the courier's collection fee.
 */

export const LOCAL_CITIES = ["Cairo"];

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
