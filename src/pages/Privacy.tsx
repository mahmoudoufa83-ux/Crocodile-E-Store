import "../styles/Policy.css";

import { useStore } from "../context/StoreContext";
import { useLanguage } from "../context/LanguageContext";

function Privacy() {
  const { settings } = useStore();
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
            {settings.privacyPolicy ||
              (isArabic
                ? "بنحتفظ ببياناتك لتأكيد الطلب والشحن فقط، ومش بنشاركها مع أي طرف تالت غير شركة الشحن."
                : "We keep your details only to confirm and deliver your order, and never share them with anyone except the courier.")}
          </div>

        </div>

      </div>
    </section>
  );
}

export default Privacy;
