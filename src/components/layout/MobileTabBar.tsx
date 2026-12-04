import "../../styles/MobileTabBar.css";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  FaHome,
  FaThLarge,
  FaSearch,
  FaShoppingCart,
  FaWhatsapp,
} from "react-icons/fa";

import { useCart } from "../../context/CartContext";
import { useStore } from "../../context/StoreContext";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

/*
 * شريط سفلي للموبايل: الرئيسية،
 * المنتجات، بحث، السلة، واتساب.
 * بيظهر على الموبايل بس، ومش بيظهر
 * في لوحة الإدارة ولا في صفحة الدفع
 * عشان ما يغطيش زرار تأكيد الطلب.
 */

function MobileTabBar() {
  const location = useLocation();

  const navigate = useNavigate();

  const { cart } = useCart();

  const { settings } = useStore();

  const { language } = useLanguage();

  const t = translations[language];

  if (
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/checkout") ||
    location.pathname.startsWith("/order-success")
  ) {
    return null;
  }

  const phone = (settings.whatsapp || "").replace(
    /\D/g,
    ""
  );

  const whatsappUrl = phone
    ? `https://wa.me/${phone}`
    : "";

  function isActive(path: string) {
    if (path === "/") {
      return location.pathname === "/";
    }

    return location.pathname.startsWith(path);
  }

  /*
   * البحث بيروح لخانة البحث الكبيرة
   * اللي في الهيرو، ولو إحنا مش في
   * الرئيسية بنرجعها الأول.
   */

  function openSearch() {
    const input =
      document.querySelector<HTMLInputElement>(
        "#hero-search-input"
      );

    if (input) {
      input.scrollIntoView({
        block: "center",
        behavior: "smooth",
      });

      input.focus();

      if (document.activeElement === input) {
        return;
      }
    }

    navigate("/", {
      state: { focusSearch: true },
    });
  }

  return (
    <nav
      className="mobile-tabbar"
      aria-label={t.mobileBar.home}
    >
      <Link
        to="/"
        className={isActive("/") ? "active" : ""}
      >
        <FaHome />

        <span>{t.mobileBar.home}</span>
      </Link>

      <Link
        to="/products"
        className={
          isActive("/products") ? "active" : ""
        }
      >
        <FaThLarge />

        <span>{t.mobileBar.products}</span>
      </Link>

      <button
        type="button"
        onClick={openSearch}
      >
        <FaSearch />

        <span>{t.mobileBar.search}</span>
      </button>

      <Link
        to="/cart"
        className={isActive("/cart") ? "active" : ""}
      >
        <FaShoppingCart />

        {cart.length > 0 && (
          <em className="tab-badge">
            {cart.length}
          </em>
        )}

        <span>{t.mobileBar.cart}</span>
      </Link>

      {whatsappUrl ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
        >
          <FaWhatsapp />

          <span>{t.mobileBar.whatsapp}</span>
        </a>
      ) : (
        <span className="tab-empty" />
      )}
    </nav>
  );
}

export default MobileTabBar;
