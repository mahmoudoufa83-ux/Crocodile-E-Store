import "../styles/Policy.css";

import { useLanguage } from "../context/LanguageContext";

const PRIVACY_AR = [
  "1. اللي بنجمعه: الاسم، رقم الموبايل، العنوان، الإيميل لو كتبته، وتفاصيل الطلب.",
  "2. بنستخدمها لتأكيد الطلب والشحن والمتابعة والدعم فقط.",
  "3. مش بنبيع أو نأجّر بياناتك لأي طرف تالت. بنشاركها بس مع شركة الشحن اللي بتوصلك الطلب.",
  "4. الدفع كاش عند الاستلام أو تحويل إنستاباي، ومش بنحتفظ بأي بيانات كروت.",
  "5. الموقع بيستخدم تخزين المتصفح لتشغيل السلة والتفضيلات.",
  "6. تقدر تطلب حذف بياناتك في أي وقت على واتساب 01025864809.",
  "7. أي تحديث للسياسة بننشره على الصفحة دي.",
].join("\n");

const PRIVACY_EN = [
  "1. What we collect: your name, mobile number, address, email if you provide it, and your order details.",
  "2. We use it only to confirm your order, deliver it, follow up and support you.",
  "3. We never sell or rent your data to anyone. We share it only with the courier delivering your order.",
  "4. Payment is cash on delivery or InstaPay transfer, and we do not store any card data.",
  "5. The site uses browser storage to run the cart and remember your preferences.",
  "6. You can ask us to delete your data at any time on WhatsApp 01025864809.",
  "7. Any update to this policy will be published on this page.",
].join("\n");

function Privacy() {
  const { isArabic } = useLanguage();

  return (
    <section className="policy-page">
      <div className="policy-container">

        <div className="section-title">
          <span>
            {isArabic
              ? "سياسة المتجر"
              : "STORE POLICY"}
          </span>

          <h2>
            {isArabic
              ? "سياسة الخصوصية"
              : "Privacy Policy"}
          </h2>
        </div>

        <div className="policy-content">

          <div
            style={{
              whiteSpace: "pre-wrap",
              lineHeight: 1.9,
            }}
          >
            {isArabic ? PRIVACY_AR : PRIVACY_EN}
          </div>

        </div>

      </div>
    </section>
  );
}

export default Privacy;
