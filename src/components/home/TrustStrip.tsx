import "../../styles/TrustStrip.css";

import {
  FaTruck,
  FaMoneyBillWave,
  FaFileInvoiceDollar,
  FaStore,
  FaBoxOpen,
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";

import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

/*
 * شريط الثقة اللي تحت الهيرو:
 * الشحن، طريقة الدفع، الفواتير،
 * أسعار الجملة، وعنوان الشركة
 * والتليفون.
 */

function TrustStrip() {
  const { language } = useLanguage();

  const t = translations[language];

  const navigate = useNavigate();

  /*
   * كارت الجملة بيوصل لقسم الجملة
   * اللي في نفس الصفحة.
   */

  function goWholesale() {
    const section =
      document.getElementById("wholesale");

    if (section) {
      /* بنسيب مسافة فوق عشان العنوان
       * ما يختفيش تحت النافبار */

      window.scrollTo({
        top:
          section.getBoundingClientRect().top +
          window.scrollY -
          110,
        behavior: "smooth",
      });

      return;
    }

    sessionStorage.setItem(
      "scrollToSection",
      "wholesale"
    );

    navigate("/");
  }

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
      icon: <FaBoxOpen />,
      title: t.home.trust5Title,
      desc: t.home.trust5Description,
      action: goWholesale,
      actionLabel: t.home.trust5Action,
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
      {items.map((item, index) => {
        const body = (
          <>
            <div className="trust-icon">
              {item.icon}
            </div>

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
          </>
        );

        if (item.action) {
          return (
            <button
              type="button"
              className="trust-item trust-item-action"
              key={index}
              onClick={item.action}
              aria-label={item.actionLabel}
            >
              {body}
            </button>
          );
        }

        return (
          <div className="trust-item" key={index}>
            {body}
          </div>
        );
      })}
    </section>
  );
}

export default TrustStrip;
