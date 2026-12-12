/*
 * =========================
 * TELEGRAM HELPERS
 * =========================
 *
 * بناء رسالة الأوردر وإرسالها.
 * مستخدمة من /api/notify-order
 * ومن /api/sweep-orders.
 *
 * التوكن ومعرّف المحادثة في
 * متغيّرات البيئة على Vercel
 * (BOT_TOKEN و CHAT_ID).
 */

const TELEGRAM_API = "https://api.telegram.org";

const ADMIN_ORDERS_URL = "https://crocodilehp.com/admin/orders";

/* قيم الدفع زي ما الموقع بيحفظها */
const PAYMENT_LABELS: Record<string, string> = {
  "Cash On Delivery": "الدفع عند الاستلام",
  InstaPay: "إنستاباي",
};

/* 28540 -> 28,540 */
function money(value: unknown): string {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "0";

  return amount.toLocaleString("en-US");
}

/*
 * ‫+201222208253 / 00201222208253
 * -> 01222208253
 */
function localPhone(value: unknown): string {
  const raw = String(value ?? "").replace(
    /[\s\-()]/g,
    ""
  );

  if (!raw) return "";

  if (raw.startsWith("+20")) {
    return `0${raw.slice(3)}`;
  }

  if (raw.startsWith("0020")) {
    return `0${raw.slice(4)}`;
  }

  /* 20 + 10 أرقام = نفس الرقم بالكود الدولي */
  if (/^20\d{10}$/.test(raw)) {
    return `0${raw.slice(2)}`;
  }

  return raw;
}

/*
 * الإيميل بيتشال لو فاضي أو مش
 * إيميل أصلًا (نقطة لوحدها مثلًا).
 */
function cleanEmail(value: unknown): string {
  const raw = String(value ?? "").trim();

  if (!raw) return "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
    return "";
  }

  return raw;
}

export function buildOrderMessage(
  order: any
): string {
  const items = Array.isArray(order?.items)
    ? order.items
    : [];

  /*
   * الإجمالي اللي العميل بيدفعه
   * (بعد الشحن ورسوم التحصيل).
   */
  const total =
    order?.finalTotal ?? order?.total ?? 0;

  const shipping = Number(
    order?.shippingCost ?? 0
  );

  const collectionFee = Number(
    order?.collectionFee ?? 0
  );

  const lines = [
    "🛒 أوردر جديد",
    "",
    `👤 الاسم: ${order?.customerName ?? ""}`,
  ];

  const email = cleanEmail(order?.email);

  if (email) {
    lines.push(`📧 الإيميل: ${email}`);
  }

  const phone = localPhone(order?.phone);

  if (phone) {
    lines.push(`📞 الموبايل: ${phone}`);
  }

  lines.push(
    `🏙️ المدينة: ${order?.city ?? ""}`,
    `📍 العنوان: ${order?.address ?? ""}`,
    `💳 الدفع: ${
      PAYMENT_LABELS[order?.paymentMethod] ??
      order?.paymentMethod ??
      ""
    }`,
    "",
    "━━━━━━━━━━━━━━",
    "",
    ...items.map(
      (item: any) =>
        `• ${item?.name ?? ""} × ${
          item?.quantity ?? ""
        }\n${money(item?.price)} جنيه`
    ),
    "",
    "━━━━━━━━━━━━━━",
    ""
  );

  if (shipping > 0) {
    lines.push(
      `🚚 الشحن: ${money(shipping)} جنيه`
    );
  }

  if (collectionFee > 0) {
    lines.push(
      `💵 رسوم التحصيل: ${money(
        collectionFee
      )} جنيه`
    );
  }

  lines.push(
    `💰 الإجمالي: ${money(total)} جنيه`
  );

  if (order?.id) {
    lines.push("", `🆔 رقم الأوردر: ${order.id}`);
  }

  lines.push(`🔗 ${ADMIN_ORDERS_URL}`);

  return lines.join("\n");
}

export async function sendTelegramMessage(
  text: string
): Promise<{ ok: boolean; error?: string }> {
  const botToken = process.env.BOT_TOKEN;
  const chatId = process.env.CHAT_ID;

  if (!botToken || !chatId) {
    return {
      ok: false,
      error: "Telegram is not configured.",
    };
  }

  try {
    const result = await fetch(
      `${TELEGRAM_API}/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          disable_web_page_preview: true,
        }),
      }
    );

    const data: any = await result
      .json()
      .catch(() => ({}));

    if (!result.ok || !data?.ok) {
      return {
        ok: false,
        error:
          data?.description ??
          "Telegram rejected the message.",
      };
    }

    return { ok: true };
  } catch (error: any) {
    return {
      ok: false,
      error:
        error?.message ?? "Telegram request failed.",
    };
  }
}
