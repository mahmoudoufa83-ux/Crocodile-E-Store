/*
 * =========================
 * ORDER NOTIFICATION API
 * =========================
 *
 * إشعار تليجرام لكل أوردر جديد.
 * كان على خدمة Railway خارجية،
 * وبقى هنا جوه الموقع نفسه.
 *
 * التوكن ومعرّف المحادثة في
 * متغيّرات البيئة على Vercel
 * (BOT_TOKEN و CHAT_ID)،
 * مش في الكود ولا في الريبو.
 *
 * الإشعار لو فشل، الأوردر نفسه
 * بيفضل محفوظ؛ الشيك أوت بيبعت
 * الطلب هنا بعد الحفظ ومش بيستنى
 * رد ناجح.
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

export default async function handler(
  request: any,
  response: any
) {
  if (request.method !== "POST") {
    response
      .status(405)
      .json({ success: false, message: "Method not allowed." });

    return;
  }

  const botToken = process.env.BOT_TOKEN;
  const chatId = process.env.CHAT_ID;

  if (!botToken || !chatId) {
    response.status(500).json({
      success: false,
      message: "Telegram is not configured.",
    });

    return;
  }

  const order = request.body ?? {};

  const items = Array.isArray(order.items)
    ? order.items
    : [];

  /*
   * الإجمالي اللي العميل بيدفعه
   * (بعد الشحن ورسوم التحصيل).
   */
  const total =
    order.finalTotal ?? order.total ?? 0;

  const shipping = Number(
    order.shippingCost ?? 0
  );

  const collectionFee = Number(
    order.collectionFee ?? 0
  );

  const lines = [
    "🛒 أوردر جديد",
    "",
    `👤 الاسم: ${order.customerName ?? ""}`,
  ];

  const email = cleanEmail(order.email);

  if (email) {
    lines.push(`📧 الإيميل: ${email}`);
  }

  const phone = localPhone(order.phone);

  if (phone) {
    lines.push(`📞 الموبايل: ${phone}`);
  }

  lines.push(
    `🏙️ المدينة: ${order.city ?? ""}`,
    `📍 العنوان: ${order.address ?? ""}`,
    `💳 الدفع: ${
      PAYMENT_LABELS[order.paymentMethod] ??
      order.paymentMethod ??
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

  if (order.orderId) {
    lines.push(
      "",
      `🆔 رقم الأوردر: ${order.orderId}`
    );
  }

  lines.push(`🔗 ${ADMIN_ORDERS_URL}`);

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
          text: lines.join("\n"),
          disable_web_page_preview: true,
        }),
      }
    );

    const data: any = await result
      .json()
      .catch(() => ({}));

    if (!result.ok || !data?.ok) {
      response.status(500).json({
        success: false,
        message:
          "Failed to send Telegram notification.",
      });

      return;
    }

    response.status(200).json({
      success: true,
      message: "Telegram notification sent.",
    });
  } catch {
    response.status(500).json({
      success: false,
      message: "Failed to send Telegram notification.",
    });
  }
}
