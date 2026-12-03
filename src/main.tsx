import React from "react";
import ReactDOM from "react-dom/client";

import { BrowserRouter } from "react-router-dom";

import App from "./App";

import "./index.css";

import { StoreProvider } from "./context/StoreContext";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";

import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { SearchProvider } from "./context/SearchContext";
import { FilterProvider } from "./context/FilterContext";
import { RecentlyViewedProvider } from "./context/RecentlyViewedContext";
import { OrderProvider } from "./context/OrderContext";
import { ProductProvider } from "./context/ProductContext";

/*
 * =========================
 * STALE PAGE RECOVERY
 * =========================
 *
 * بعد كل نشر أسماء ملفات الموقع بتتغير.
 * لو المتصفح كان محتفظ بالصفحة القديمة
 * (واتساب أو فيسبوك بيعملوا كده كتير)،
 * تحميل صفحة جديدة بيفشل وبتفضل فاضية
 * لحد ما الزائر يعمل تحديث بنفسه.
 *
 * هنا بنعمل التحديث مرة واحدة أوتوماتيك.
 */

const RELOAD_KEY = "crocodile-chunk-reload";

function reloadOnce() {
  try {
    const last = Number(
      sessionStorage.getItem(RELOAD_KEY) || 0
    );

    if (Date.now() - last < 10000) return;

    sessionStorage.setItem(
      RELOAD_KEY,
      String(Date.now())
    );
  } catch {
    return;
  }

  window.location.reload();
}

window.addEventListener(
  "vite:preloadError",
  ((event: Event) => {
    event.preventDefault();

    reloadOnce();
  }) as EventListener
);

window.addEventListener(
  "unhandledrejection",
  (event) => {
    const reason = event.reason as
      | { message?: string }
      | string
      | undefined;

    const message = String(
      (typeof reason === "object" && reason
        ? reason.message
        : reason) || ""
    );

    if (
      /dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError/i.test(
        message
      )
    ) {
      reloadOnce();
    }
  }
);

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <BrowserRouter>

      <LanguageProvider>

        <StoreProvider>

          <ThemeProvider>

            <AuthProvider>

              <SearchProvider>

                <FilterProvider>

                  <RecentlyViewedProvider>

                    <OrderProvider>

                      <WishlistProvider>

                        <ProductProvider>

                          <CartProvider>

                            <App />

                          </CartProvider>

                        </ProductProvider>

                      </WishlistProvider>

                    </OrderProvider>

                  </RecentlyViewedProvider>

                </FilterProvider>

              </SearchProvider>

            </AuthProvider>

          </ThemeProvider>

        </StoreProvider>

      </LanguageProvider>

    </BrowserRouter>
  </React.StrictMode>
);