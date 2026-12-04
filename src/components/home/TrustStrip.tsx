import "../../styles/TrustStrip.css";

import {
  FaTruck,
  FaMoneyBillWave,
  FaFileInvoiceDollar,
  FaStore,
} from "react-icons/fa";

import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

/*
 * شريط الثقة اللي تحت الهيرو:
 * الشحن، طريقة الدفع، الفواتير،
 * وعنوان المحل والتليفون.
 */

function TrustStrip() {
  const { language } = useLanguage();

  const t = translations[language];

  const items = [
    {
      icon: <FaTruck />,
      title: t.home.trust1Title,
      desc: t.home.trust1Description,
    },
    {
      icon: <FaMoneyBillWave />,
      title: t.home.trust2Title,
      desc: t.home.trust2Description,
    },
    {
      icon: <FaFileInvoiceDollar />,
      title: t.home.trust3Title,
      desc: t.home.trust3Description,
    },
    {
      icon: <FaStore />,
      title: t.home.trust4Title,
      desc: t.home.trust4Description,
      link: "tel:01025864809",
      linkText: "01025864809",
    },
  ];

  return (
    <section className="trust-strip">
      {items.map((item, index) => (
        <div className="trust-item" key={index}>
          <div className="trust-icon">{item.icon}</div>

          <div className="trust-text">
            <h3>{item.title}</h3>

            <p>
              {item.desc}

              {item.link && (
                <>
                  {" "}
                  <a href={item.link} dir="ltr">
                    {item.linkText}
                  </a>
                </>
              )}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}

export default TrustStrip;
