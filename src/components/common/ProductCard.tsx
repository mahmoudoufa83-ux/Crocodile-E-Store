import "../../styles/ProductCard.css";

import { motion } from "framer-motion";

import {
  FaHeart,
  FaShoppingCart,
  FaBolt,
} from "react-icons/fa";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import type { Product } from "../../types/Product";

import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

import {
  readComparePick,
  saveComparePick,
} from "../../utils/comparePick";

function ProductCard({
  product,
}: {
  product: Product;
}) {
  const { language } = useLanguage();
  const t = translations[language];
  const navigate = useNavigate();

  const { addToCart } = useCart();
  const { addToWishlist } = useWishlist();

  const discount =
    (product.oldPrice ?? 0) >
    (product.price ?? 0)
      ? Math.round(
          (((product.oldPrice ?? 0) -
            (product.price ?? 0)) /
            (product.oldPrice ?? 1)) *
            100
        )
      : 0;

  const productPath = `/product/${String(product.id)}`;

  /*
   * «قارن» على الطابعات بس. لو فيه
   * طابعة متختارة قبل كده، بنكمل
   * بيها بدل ما نبدأ من الأول.
   */
  const isPrinter =
    (product.category || "").toUpperCase() ===
    "PRINTER";

  const comparePick = isPrinter
    ? readComparePick()
    : "";

  const comparePath =
    comparePick &&
    comparePick !== String(product.id)
      ? `/compare?a=${comparePick}&b=${product.id}`
      : `/compare?a=${product.id}`;

  function openProduct() {
    navigate(productPath);
  }

  function handleWishlist(
    event: React.MouseEvent
  ) {
    event.stopPropagation();
    event.preventDefault();

    addToWishlist(product);
  }

  function handleAddToCart(
    event: React.MouseEvent
  ) {
    event.stopPropagation();
    event.preventDefault();

    if ((product.stock ?? 0) === 0) {
      return;
    }

    addToCart({
      id: product.id,
      name:
        product.name ||
        t.products.title,
      price: product.price ?? 0,
      image:
        product.image ||
        "https://via.placeholder.com/300x300?text=No+Image",
      brand:
        product.brand || "Unknown",
      category:
        product.category || "Unknown",
      stock: product.stock ?? 0,
    });
  }

  function handleBuyNow(
    event: React.MouseEvent
  ) {
    event.stopPropagation();
    event.preventDefault();

    if ((product.stock ?? 0) === 0) {
      return;
    }

    addToCart({
      id: product.id,
      name:
        product.name ||
        t.products.title,
      price: product.price ?? 0,
      image:
        product.image ||
        "https://via.placeholder.com/300x300?text=No+Image",
      brand:
        product.brand || "Unknown",
      category:
        product.category || "Unknown",
      stock: product.stock ?? 0,
    });

    navigate("/checkout");
  }

  /*
   * =========================
   * SPRING TRANSITIONS
   * =========================
   *
   * إعدادات مشتركة للحركة المرنة
   * (spring physics) عبر كل الأزرار
   * والكارت، عشان الإحساس يبقى
   * موحّد في كل حتة.
   */

  const cardSpring = {
    type: "spring" as const,
    stiffness: 260,
    damping: 20,
  };

  const buttonSpring = {
    type: "spring" as const,
    stiffness: 400,
    damping: 17,
  };

  return (
    <motion.div
      className="product-card"
      whileHover={{
        y: -10,
        scale: 1.015,
      }}
      transition={cardSpring}
    >

      {/* =========================
          PRODUCT IMAGE
      ========================== */}

      <div
        className="product-image"
        onClick={openProduct}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" ||
            event.key === " "
          ) {
            openProduct();
          }
        }}
      >

        {discount > 0 && (
          <span className="discount-badge">
            -{discount}%
          </span>
        )}

        {(product.stock ?? 0) === 0 && (
          <span className="stock-badge">
            {t.product.unavailable}
          </span>
        )}

        {(product.stock ?? 0) > 0 &&
          (product.stock ?? 0) <= 3 && (
            <span className="low-stock-badge">
              {t.product.lowStock.replace(
                "{count}",
                String(product.stock)
              )}
            </span>
          )}

        <img
          src={
            product.image ||
            "https://via.placeholder.com/300x300?text=No+Image"
          }
          alt={
            product.name ||
            "Product"
          }
          loading="lazy"
          decoding="async"
          width="300"
          height="300"
        />

      </div>

      {/* =========================
          WISHLIST
      ========================== */}

      <motion.button
        type="button"
        className="wishlist-btn"
        onClick={handleWishlist}
        aria-label={t.products.wishlist}
        whileHover={{
          scale: 1.15,
          rotate: -8,
        }}
        whileTap={{
          scale: 0.9,
        }}
        transition={buttonSpring}
      >
        <FaHeart />
      </motion.button>

      {/* =========================
          PRODUCT INFO
      ========================== */}

      <div className="product-info">

        <span className="category">
          {product.category ||
            "Unknown"}
        </span>

        {/* =========================
            PRODUCT TITLE
        ========================== */}

        <Link
          to={productPath}
          className="product-title"
          onClick={() => {
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            });
          }}
        >
          <h3>
            {product.name ||
              t.products.title}
          </h3>
        </Link>

        {/* =========================
            BRAND
        ========================== */}

        <p className="brand">
          {product.brand || t.products.unknownBrand}
        </p>

        {/* =========================
            PRICE
        ========================== */}

        <div className="price">

          <h2>
            {Number(product.price ?? 0).toLocaleString()}{" "}
            {t.products.egp}
          </h2>

          {(product.oldPrice ?? 0) >
            (product.price ?? 0) && (
            <span>
              {product.oldPrice} {t.products.egp}
            </span>
          )}

        </div>

        {/* =========================
            ADD TO CART / BUY NOW
        ========================== */}

        <div className="action-buttons">

          <motion.button
            type="button"
            className="add-cart"
            disabled={
              (product.stock ?? 0) === 0
            }
            onClick={handleAddToCart}
            whileHover={
              (product.stock ?? 0) > 0
                ? { scale: 1.04 }
                : undefined
            }
            whileTap={
              (product.stock ?? 0) > 0
                ? { scale: 0.95 }
                : undefined
            }
            transition={buttonSpring}
          >
            <FaShoppingCart />

            {(product.stock ?? 0) > 0
              ? t.products.addToCart
              : t.products.outOfStock}
          </motion.button>

          <motion.button
            type="button"
            className="buy-now"
            disabled={
              (product.stock ?? 0) === 0
            }
            onClick={handleBuyNow}
            whileHover={
              (product.stock ?? 0) > 0
                ? { scale: 1.04 }
                : undefined
            }
            whileTap={
              (product.stock ?? 0) > 0
                ? { scale: 0.95 }
                : undefined
            }
            transition={buttonSpring}
          >
            <FaBolt />

            {t.products.buyNow}
          </motion.button>

        </div>

        {isPrinter && (
          <Link
            className="compare-btn"
            to={comparePath}
            onClick={() =>
              saveComparePick(String(product.id))
            }
          >
            {t.products.compare}
          </Link>
        )}

      </div>
    </motion.div>
  );
}

export default ProductCard;