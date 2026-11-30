import "../../styles/WhyChooseUs.css";
import {
  FaTruck,
  FaShieldAlt,
  FaHeadset,
  FaTags,
} from "react-icons/fa";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

function WhyChooseUs() {
  const { language } = useLanguage();
  const t = translations[language];

  const features = [
    {
      icon: <FaTruck />,
      title: t.home.why1Title,
      desc: t.home.why1Description,
    },
    {
      icon: <FaShieldAlt />,
      title: t.home.why2Title,
      desc: t.home.why2Description,
    },
    {
      icon: <FaTags />,
      title: t.home.why3Title,
      desc: t.home.why3Description,
    },
    {
      icon: <FaHeadset />,
      title: t.home.why4Title,
      desc: t.home.why4Description,
    },
  ];

  return (
    <section className="why">
      <div className="section-title">
        <span>{t.home.whySpan}</span>

        <h2>{t.home.whyTitle}</h2>

        <p>{t.home.whyDescription}</p>
      </div>

      <div className="why-grid">
        {features.map((item, index) => (
          <div className="why-card" key={index}>
            <div className="why-icon">{item.icon}</div>

            <h3>{item.title}</h3>

            <p>{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default WhyChooseUs;
