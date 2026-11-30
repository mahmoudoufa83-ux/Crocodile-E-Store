import "../../styles/WhyChooseUs.css";

import {
  FaTruck,
  FaShieldAlt,
  FaHeadset,
  FaTags,
} from "react-icons/fa";

function WhyChooseUs() {
  const features = [
    {
      icon: <FaTruck />,
      title: "شحن سريع",
      desc: "شحن سريع وآمن لكل محافظات مصر.",
    },
    {
      icon: <FaShieldAlt />,
      title: "أصلي وكومباتبل بكل صراحة",
      desc: "منتجات أصلية وكومباتبل عالي الجودة، ونوع كل منتج موضح بوضوح في اسمه ووصفه.",
    },
    {
      icon: <FaTags />,
      title: "أحسن الأسعار",
      desc: "أسعار منافسة وأسعار جملة خاصة للمحلات والشركات.",
    },
    {
      icon: <FaHeadset />,
      title: "دعم محترف",
      desc: "فريقنا جاهز يساعدك تختار الطابعة والأحبار المناسبة لشغلك.",
    },
  ];

  return (
    <section className="why">

      <div className="section-title">

        <span>ليه كروكودايل</span>

        <h2>حلول طباعة تثق فيها</h2>

        <p>
          كل اللي محتاجه لشغل الطباعة في مكان واحد.
        </p>

      </div>

      <div className="why-grid">

        {features.map((item, index) => (

          <div className="why-card" key={index}>

            <div className="why-icon">

              {item.icon}

            </div>

            <h3>{item.title}</h3>

            <p>{item.desc}</p>

          </div>

        ))}

      </div>

    </section>
  );
}

export default WhyChooseUs;