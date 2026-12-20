import "./App.css";
import "./styles/DarkMode.css";

import {
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import WhatsAppButton from "./components/common/WhatsAppButton";
import MobileTabBar from "./components/layout/MobileTabBar";
import ScrollManager from "./components/common/ScrollManager";
import PageTitle from "./components/common/PageTitle";

import { ABOUT_PAGE_LIVE } from "./config/features";

import ProtectedRoute from "./components/auth/ProtectedRoute";

import { lazy, Suspense, useEffect } from "react";

import { useLanguage } from "./context/LanguageContext";
import { translations } from "./translations";

const Home = lazy(() => import("./pages/Home"));
const Products = lazy(() => import("./pages/Products"));
const Compare = lazy(() => import("./pages/Compare"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const Cart = lazy(() => import("./pages/Cart"));
const Wishlist = lazy(() => import("./pages/Wishlist"));

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const NotFound = lazy(() => import("./pages/NotFound"));
const TrackOrder = lazy(() => import("./pages/TrackOrder"));

const Checkout = lazy(() => import("./pages/Checkout"));
const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
const MyOrders = lazy(() => import("./pages/MyOrders"));

const Returns = lazy(() => import("./pages/Returns"));
const Terms = lazy(() => import("./pages/Terms"));
const About = lazy(() => import("./pages/About"));
const Privacy = lazy(() => import("./pages/Privacy"));

const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminProducts = lazy(() => import("./pages/AdminProducts"));
const AdminOrders = lazy(() => import("./pages/AdminOrders"));
const AdminReviews = lazy(() => import("./pages/AdminReviews"));
const AdminCustomers = lazy(() => import("./pages/AdminCustomers"));
const CustomerDetails = lazy(() => import("./pages/CustomerDetails"));
const AdminSettings = lazy(() => import("./pages/AdminSettings"));

function PageLoader() {
  const { language } = useLanguage();
  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontSize: "18px",
        color: "#555555",
      }}
    >
      {translations[language].common.loading}
    </div>
  );
}

function App() {

  /*
   * The dark mode stylesheet is written for the
   * public pages. Admin screens keep their own
   * colours, so the html element carries an
   * "admin-route" marker whenever we are inside
   * the admin panel.
   */

  const location = useLocation();

  useEffect(() => {

    const isAdmin =
      location.pathname.startsWith("/admin");

    document.documentElement
      .classList.toggle("admin-route", isAdmin);

  }, [location.pathname]);

  return (
    <>
      {/* =========================
          NAVBAR
      ========================== */}

      <Navbar />

      {/* =========================
          SCROLL MANAGER
      ========================== */}

      <ScrollManager />

      {/* =========================
          PAGE TITLE
      ========================== */}

      <PageTitle />

      {/* =========================
          ROUTES
      ========================== */}

      <Suspense fallback={<PageLoader />}>
        <Routes>

        {/* =========================
            PUBLIC
        ========================== */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/products"
          element={<Products />}
        />

        <Route
          path="/compare"
          element={<Compare />}
        />

        <Route
          path="/product/:id"
          element={
            <ProductDetails />
          }
        />

        <Route
          path="/cart"
          element={<Cart />}
        />

        <Route
          path="/wishlist"
          element={<Wishlist />}
        />

        {/* =========================
            LOGIN / REGISTER
        ========================== */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* =========================
            CHECKOUT
            GUEST CHECKOUT
        ========================== */}

        <Route
          path="/checkout"
          element={<Checkout />}
        />

        {/* =========================
            ORDER SUCCESS
        ========================== */}

        <Route
          path="/order-success"
          element={
            <OrderSuccess />
          }
        />

        {/* =========================
            RETURNS
        ========================== */}

        <Route
          path="/returns"
          element={<Returns />}
        />

        {/* =========================
            TERMS
        ========================== */}

        {ABOUT_PAGE_LIVE && (
          <Route
            path="/about"
            element={<About />}
          />
        )}

        <Route
          path="/terms"
          element={<Terms />}
        />

        {/* =========================
            PRIVACY
        ========================== */}

        <Route
          path="/privacy"
          element={<Privacy />}
        />

        {/* =========================
            ORDERS
        ========================== */}

        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />

        {/* =========================
            ADMIN DASHBOARD
        ========================== */}

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* =========================
            ADMIN PRODUCTS
        ========================== */}

        <Route
          path="/admin/products"
          element={
            <ProtectedRoute>
              <AdminProducts />
            </ProtectedRoute>
          }
        />

        {/* =========================
            ADMIN ORDERS
        ========================== */}

        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute>
              <AdminOrders />
            </ProtectedRoute>
          }
        />

        {/* =========================
            ADMIN REVIEWS
        ========================== */}

        <Route
          path="/admin/reviews"
          element={
            <ProtectedRoute>
              <AdminReviews />
            </ProtectedRoute>
          }
        />

        {/* =========================
            ADMIN CUSTOMERS
        ========================== */}

        <Route
          path="/admin/customers"
          element={
            <ProtectedRoute>
              <AdminCustomers />
            </ProtectedRoute>
          }
        />

        {/* =========================
            CUSTOMER DETAILS
        ========================== */}

        <Route
          path="/admin/customers/:id"
          element={
            <ProtectedRoute>
              <CustomerDetails />
            </ProtectedRoute>
          }
        />

        {/* =========================
            ADMIN SETTINGS
        ========================== */}

        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute>
              <AdminSettings />
            </ProtectedRoute>
          }
        />

        {/* =========================
            TRACK ORDER
        ========================== */}

        <Route
          path="/track"
          element={<TrackOrder />}
        />

        {/* =========================
            404
        ========================== */}

        <Route path="*" element={<NotFound />} />

      </Routes>
      </Suspense>

      {/* =========================
          FOOTER
      ========================== */}

      <Footer />

      {/* =========================
          WHATSAPP
      ========================== */}

      <WhatsAppButton />

      {/* =========================
          MOBILE BOTTOM BAR
      ========================== */}

      <MobileTabBar />
    </>
  );
}

export default App;