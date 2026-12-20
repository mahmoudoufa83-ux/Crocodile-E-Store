import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { useLanguage } from "../../context/LanguageContext";
import { ABOUT_PAGE_LIVE } from "../../config/features";
import { translations } from "../../translations";

/*
 * عنوان الصفحة في تاب المتصفح وفي جوجل.
 * كل صفحة ليها عنوان من موضوعها بدل
 * العنوان الواحد اللي كان بيتكرر على كل
 * الصفحات.
 *
 * صفحات المنتجات (/products و /product/:id)
 * بتحدد عنوانها بنفسها من البحث أو اسم
 * المنتج، فبنسيبها زي ما هي.
 */

const ROUTE_TITLES: Record<string, string> = {
  "/": "home",
  "/cart": "cart",
  "/checkout": "checkout",
  "/wishlist": "wishlist",
  "/track": "track",
  "/returns": "returns",
  "/terms": "terms",
  "/privacy": "privacy",
  "/compare": "compare",
  "/orders": "orders",
  "/login": "login",
  "/register": "register",
  "/order-success": "orderSuccess",
  ...(ABOUT_PAGE_LIVE ? { "/about": "about" } : {}),
};

function PageTitle() {
  const { pathname } = useLocation();
  const { language } = useLanguage();

  useEffect(() => {
    if (
      pathname.startsWith("/admin") ||
      pathname === "/products" ||
      pathname.startsWith("/product/")
    ) {
      return;
    }

    const pages = translations[language].pages as unknown as Record<
      string,
      string
    >;

    const key = ROUTE_TITLES[pathname] || "notFound";

    const title = pages[key];

    if (title) {
      document.title = title;
    }
  }, [pathname, language]);

  return null;
}

export default PageTitle;
