import { useEffect } from "react";

import Reveal from "../components/common/Reveal";

import Hero from "../components/home/Hero";
import Categories from "../components/home/Categories";
import FeaturedProducts from "../components/home/FeaturedProducts";
import Offers from "../components/home/Offers";
import WhyChooseUs from "../components/home/WhyChooseUs";
import Brands from "../components/home/Brands";
import Testimonials from "../components/home/Testimonials";

function Home() {
  useEffect(() => {
    const sectionId =
      sessionStorage.getItem("scrollToSection");

    if (!sectionId) return;

    sessionStorage.removeItem("scrollToSection");

    if (sectionId === "home") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    setTimeout(() => {
      const section =
        document.getElementById(sectionId);

      if (section) {
        section.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }, 100);
  }, []);

  return (
    <>
      {/* =========================
          HERO
          (يظهر فورًا من غير حركة)
      ========================== */}

      <Hero />

      {/* =========================
          CATEGORIES
      ========================== */}

      <Reveal>
        <Categories />
      </Reveal>

      {/* =========================
          FEATURED PRODUCTS
      ========================== */}

      <Reveal>
        <FeaturedProducts />
      </Reveal>

      {/* =========================
          OFFERS
      ========================== */}

      <Reveal>
        <Offers />
      </Reveal>

      {/* =========================
          WHY CHOOSE US
      ========================== */}

      <Reveal>
        <WhyChooseUs />
      </Reveal>

      {/* =========================
          BRANDS
      ========================== */}

      <Reveal>
        <Brands />
      </Reveal>

      {/* =========================
          TESTIMONIALS
      ========================== */}

      <Reveal>
        <Testimonials />
      </Reveal>
    </>
  );
}

export default Home;