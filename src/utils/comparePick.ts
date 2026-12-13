/*
 * =========================
 * COMPARE PICK
 * =========================
 *
 * أول طابعة العميل بيدوس عليها
 * «قارن» بنحفظها هنا، عشان لما
 * يدوس على طابعة تانية نكمّل
 * المقارنة بدل ما نبدأ من الأول.
 */

const KEY = "crocodile-compare-pick";

export function readComparePick(): string {
  try {
    return localStorage.getItem(KEY) || "";
  } catch {
    return "";
  }
}

export function saveComparePick(id: string) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* التخزين مش متاح - مش مشكلة */
  }
}

export function clearComparePick() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* التخزين مش متاح - مش مشكلة */
  }
}
