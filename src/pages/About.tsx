import "../styles/Policy.css";

import { useEffect } from "react";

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

  /*
   * وصف الصفحة في جوجل، زي باقي
   * الصفحات. بنرجّع الوصف القديم لما
   * الزائر يمشي من الصفحة.
   */

  useEffect(() => {
    const description = isArabic
      ? "كروكودايل للأحبار: أحبار وتونر وريبون وطابعات أصلية ومتوافقة بأسعار جملة، في 21 ضريح سعد زغلول، السيدة زينب، القاهرة. توصيل للقاهرة والجيزة وباقي محافظات مصر."
      : "Crocodile Print Solutions: original and compatible inks, toners, ribbons and printers at wholesale prices, at 21 Darih Saad Zaghloul, El Sayeda Zeinab, Cairo. Delivery to Cairo, Giza and all governorates of Egypt.";

    let meta = document.querySelector(
      'meta[name="description"]'
    ) as HTMLMetaElement | null;

    const previous = meta ? meta.content : null;

    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }

    meta.content = description;

    return () => {
      if (previous !== null && meta) {
        meta.content = previous;
      }
    };
  }, [isArabic]);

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

التوصيل: القاهرة بيوصلك طلبك من مندوبين المحل نفسه، والجيزة وباقي محافظات مصر عن طريق شركة شحن.

لو محتاج فاتورة إلكترونية ضريبية، بنصدرها لك على الطلب.`
              : `Crocodile Print Solutions is a print supplies shop: inks, toners, ribbons and printers, original and compatible, at wholesale prices for shops and businesses.

We are at 21 Darih Saad Zaghloul, El Sayeda Zeinab, Cairo.

Delivery: Cairo is delivered by the shop's own couriers, and Giza and the rest of Egypt's governorates by a shipping company.

If you need a tax e-invoice, we issue it with your order.`}
          </div>

          {/*
           * رقم الواتساب لينك فعلي، مش نص
           * جاف، عشان العميل يدوس عليه من
           * الموبايل على طول.
           */}

          <p className="about-whatsapp">
            {isArabic
              ? "للطلب أو السؤال: واتساب "
              : "To order or ask: WhatsApp "}

            <a
              href="https://wa.me/201025864809"
              target="_blank"
              rel="noopener noreferrer"
            >
              01025864809
            </a>
          </p>

        </div>

      </div>
    </section>
  );
}

export default About;
