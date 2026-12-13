import { useEffect } from "react";

import Reveal from "../components/common/Reveal";

import Hero from "../components/home/Hero";
import CategoryCircles from "../components/home/CategoryCircles";
import TrustStrip from "../components/home/TrustStrip";
import BestSellers from "../components/home/BestSellers";
import Categories from "../components/home/Categories";
import FeaturedProducts from "../components/home/FeaturedProducts";
import Offers from "../components/home/Offers";
import WhyChooseUs from "../components/home/WhyChooseUs";
import Brands from "../components/home/Brands";
import Wholesale from "../components/home/Wholesale";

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
          CATEGORY CIRCLES
      ========================== */}

      <CategoryCircles />

      {/* =========================
          TRUST STRIP
      ========================== */}

      <TrustStrip />

      {/* =========================
          BEST SELLERS
      ========================== */}

      <Reveal>
        <BestSellers />
      </Reveal>

      {/* =========================
          WHOLESALE
      ========================== */}

      <Reveal>
        <Wholesale />
      </Reveal>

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

    </>
  );
}

export default Home;