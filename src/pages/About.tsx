import "../styles/Policy.css";

import { useLanguage } from "../context/LanguageContext";

/*
 * صفحة «من نحن».
 *
 * النصوص دي مكتوبة من حقائق مؤكدة بس:
 * اسم المحل، والعنوان، واللي بيتباع،
 * والفاتورة الضريبية، والتوصيل، ورقم
 * الواتساب. مفيش سنين خبرة ولا عدد
 * فروع ولا ضمان ولا أرقام أرضية.
 *
 * الصفحة متقفلة لحد ما محمود يوافق على
 * النص (شوف src/config/features.ts).
 */

function About() {
  const { isArabic } = useLanguage();

  return (
    <section className="policy-page">
      <div className="policy-container">

        <div className="section-title">
          <span>
            {isArabic ? "المتجر" : "THE STORE"}
          </span>

          <h2>{isArabic ? "من نحن" : "About Us"}</h2>
        </div>

        <div className="policy-content">

          <div
            style={{
              whiteSpace: "pre-wrap",
              lineHeight: 1.9,
            }}
          >
            {isArabic
              ? `كروكودايل للأحبار محل متخصص في مستلزمات الطباعة: أحبار وتونر وريبون وطابعات، أصلي ومتوافق، بأسعار جملة للمحلات والشركات.

إحنا في 21 ضريح سعد زغلول، السيدة زينب، القاهرة.

التوصيل: القاهرة والجيزة بيوصلك طلبك من مندوبين المحل نفسه، وباقي محافظات مصر عن طريق شركة شحن.

لو محتاج فاتورة إلكترونية ضريبية، بنصدرها لك على الطلب.

للطلب أو السؤال: واتساب 01025864809.`
              : `Crocodile Print Solutions is a print supplies shop: inks, toners, ribbons and printers, original and compatible, at wholesale prices for shops and businesses.

We are at 21 Darih Saad Zaghloul, El Sayeda Zeinab, Cairo.

Delivery: Cairo and Giza are delivered by the shop's own couriers, and the rest of Egypt's governorates by a shipping company.

If you need a tax e-invoice, we issue it with your order.

To order or ask: WhatsApp 01025864809.`}
          </div>

        </div>

      </div>
    </section>
  );
}

export default About;
