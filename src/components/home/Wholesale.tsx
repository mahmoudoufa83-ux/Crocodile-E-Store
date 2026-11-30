import "../../styles/Wholesale.css";

import { useStore } from "../../context/StoreContext";

function Wholesale() {
  const { settings } = useStore();

  const whatsappNumber = (
    settings.whatsapp || "201025864809"
  ).replace(/[^0-9]/g, "");

  return (
    <section className="wholesale" id="wholesale">
      <div className="section-title">
        <span>للمحلات والشركات</span>

        <h2>جملة للمحلات والشركات والمكاتب</h2>

        <p>
          لو عندك محل أو شركة أو مكتب، كروكودايل للأحبار
          بيوفرلك أحبار وتونر وطابعات بسعر الجملة، مع فواتير
          إلكترونية وضريبية معتمدة، وشحن لكل المحافظات. اطلب
          عرض سعر لكمياتك وهنرد عليك بسرعة.
        </p>
      </div>

      <div className="wholesale-actions">
        <a
          className="primary-btn"
          href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
            "أهلاً، عايز عرض سعر جملة"
          )}`}
          target="_blank"
          rel="noreferrer"
        >
          اطلب عرض سعر على واتساب
        </a>
      </div>
    </section>
  );
}

export default Wholesale;
