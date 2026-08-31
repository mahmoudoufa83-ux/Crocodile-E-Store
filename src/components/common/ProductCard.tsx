import "../../styles/ProductCard.css";

import {
  FaHeart,
  FaShoppingCart,
  FaBolt,
  FaTruck,
} from "react-icons/fa";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import type { Product } from "../../types/Product";

import { FREE_SHIPPING_ACTIVE } from "../../config/shipping";

function ProductCard({
  product,
}: {
  product: Product;
}) {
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
        "Unnamed Product",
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
        "Unnamed Product",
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

  return (
    <div className="product-card">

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
            Out Of Stock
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

      <button
        type="button"
        className="wishlist-btn"
        onClick={handleWishlist}
        aria-label="Add to wishlist"
      >
        <FaHeart />
      </button>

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
              "Unnamed Product"}
          </h3>
        </Link>

        {/* =========================
            BRAND
        ========================== */}

        <p className="brand">
          {product.brand ||
            "Unknown"}
        </p>

        {/* =========================
            PRICE
        ========================== */}

        <div className="price">

          <h2>
            {product.price ?? 0} EGP
          </h2>

          {(product.oldPrice ?? 0) >
            (product.price ?? 0) && (
            <span>
              {product.oldPrice} EGP
            </span>
          )}

        </div>

        {/* =========================
            FREE SHIPPING BADGE
        ========================== */}

        {FREE_SHIPPING_ACTIVE && (
          <div className="free-shipping-badge">
            <FaTruck />
            شحن مجاني لفترة محدودة
          </div>
        )}

        {/* =========================
            ADD TO CART / BUY NOW
        ========================== */}

        <div className="action-buttons">

          <button
            type="button"
            className="add-cart"
            disabled={
              (product.stock ?? 0) === 0
            }
            onClick={handleAddToCart}
          >
            <FaShoppingCart />

            {(product.stock ?? 0) > 0
              ? "Add To Cart"
              : "Out Of Stock"}
          </button>

          <button
            type="button"
            className="buy-now"
            disabled={
              (product.stock ?? 0) === 0
            }
            onClick={handleBuyNow}
          >
            <FaBolt />

            Buy It Now
          </button>

        </div>

      </div>
    </div>
  );
}

export default ProductCard;