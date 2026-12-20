import "../styles/ProductDetails.css";

import {
  FaShoppingCart,
  FaHeart,
  FaStar,
  FaMinus,
  FaPlus,
} from "react-icons/fa";

import { FaWhatsapp } from "react-icons/fa6";

import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

import {
  useState,
  useEffect,
} from "react";

import { useParams } from "react-router-dom";

import { useProducts } from "../context/ProductContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useRecentlyViewed } from "../context/RecentlyViewedContext";

import RelatedProducts from "../components/products/RelatedProducts";
import RecentlyViewed from "../components/products/RecentlyViewed";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";

function ProductDetails() {
  const { language } = useLanguage();
  const t = translations[language];
  const { id } = useParams();

  const {
    products,
    loading,
  } = useProducts();

  const { addToCart } = useCart();

  const { addToWishlist } =
    useWishlist();

  const { addViewed } =
    useRecentlyViewed();

  const [quantity, setQuantity] =
    useState(1);

  const [reviews, setReviews] =
    useState<
      {
        id: string;
        name: string;
        review: string;
        rating: number;
      }[]
    >([]);

  const [reviewName, setReviewName] =
    useState("");

  const [reviewText, setReviewText] =
    useState("");

  const [reviewRating, setReviewRating] =
    useState(5);

  const [reviewSent, setReviewSent] =
    useState(false);

  /*
   * المواصفات التفصيلية: بنعرض أول 3 سطور
   * وباقي السطور ورا زرار "المزيد من المواصفات".
   */
  const [showAllSpecs, setShowAllSpecs] =
    useState(false);

  const [sendingReview, setSendingReview] =
    useState(false);

  /*
   * مهم جداً:
   * الـ ID القادم من URL يكون String
   * بينما Firestore ممكن يكون String أو Number.
   *
   * لذلك نقارن بعد تحويل الاثنين إلى String.
   */
  const product = products.find(
    (item) =>
      String(item.id) === String(id)
  );

  /*
   * سطور المواصفات التفصيلية للمنتج،
   * من غير سطور فاضية.
   */
  const detailedSpecs = (product?.specs ?? [])
    .map((line) => String(line).trim())
    .filter((line) => line.length > 0);

  /*
   * =========================
   * PRODUCT SEO
   * =========================
   *
   * تحديث عنوان الصفحة وبيانات
   * SEO تلقائياً حسب المنتج.
   */

  useEffect(() => {
    if (!product) {
      return;
    }

    const productName =
      product.name ||
      "Product";

    const brand =
      product.brand ||
      "Crocodile Print Solutions";

    const productDescription =
      product.description?.trim() ||
      `${productName} from ${brand}. Available at Crocodile Print Solutions with competitive prices in Egypt.`;

    const productUrl =
      `https://crocodilehp.com/product/${product.id}`;

    const productImage =
      product.image ||
      "https://crocodilehp.com/favicon.png";

    /*
     * TITLE
     */
    document.title =
      `${productName} | ${brand} | ${
        language === "ar"
          ? "كروكودايل للأحبار"
          : "Crocodile Print Solutions"
      }`;

    /*
     * DESCRIPTION
     */
    let descriptionMeta =
      document.querySelector(
        'meta[name="description"]'
      ) as HTMLMetaElement | null;

    if (!descriptionMeta) {
      descriptionMeta =
        document.createElement("meta");

      descriptionMeta.name =
        "description";

      document.head.appendChild(
        descriptionMeta
      );
    }

    descriptionMeta.content =
      productDescription;

    /*
     * ROBOTS
     */
    let robotsMeta =
      document.querySelector(
        'meta[name="robots"]'
      ) as HTMLMetaElement | null;

    if (!robotsMeta) {
      robotsMeta =
        document.createElement("meta");

      robotsMeta.name =
        "robots";

      document.head.appendChild(
        robotsMeta
      );
    }

    robotsMeta.content =
      "index, follow";

    /*
     * CANONICAL
     */
    let canonical =
      document.querySelector(
        'link[rel="canonical"]'
      ) as HTMLLinkElement | null;

    if (!canonical) {
      canonical =
        document.createElement("link");

      canonical.rel =
        "canonical";

      document.head.appendChild(
        canonical
      );
    }

    canonical.href =
      productUrl;

    /*
     * =========================
     * OPEN GRAPH
     * =========================
     */

    function setMetaProperty(
      property: string,
      content: string
    ) {
      let meta =
        document.querySelector(
          `meta[property="${property}"]`
        ) as HTMLMetaElement | null;

      if (!meta) {
        meta =
          document.createElement(
            "meta"
          );

        meta.setAttribute(
          "property",
          property
        );

        document.head.appendChild(
          meta
        );
      }

      meta.content =
        content;
    }

    setMetaProperty(
      "og:title",
      productName
    );

    setMetaProperty(
      "og:description",
      productDescription
    );

    setMetaProperty(
      "og:url",
      productUrl
    );

    setMetaProperty(
      "og:type",
      "product"
    );

    setMetaProperty(
      "og:site_name",
      "Crocodile Print Solutions"
    );

    setMetaProperty(
      "og:image",
      productImage
    );

    /*
     * =========================
     * TWITTER
     * =========================
     */

    function setMetaName(
      name: string,
      content: string
    ) {
      let meta =
        document.querySelector(
          `meta[name="${name}"]`
        ) as HTMLMetaElement | null;

      if (!meta) {
        meta =
          document.createElement(
            "meta"
          );

        meta.name =
          name;

        document.head.appendChild(
          meta
        );
      }

      meta.content =
        content;
    }

    setMetaName(
      "twitter:card",
      "summary_large_image"
    );

    setMetaName(
      "twitter:title",
      productName
    );

    setMetaName(
      "twitter:description",
      productDescription
    );

    setMetaName(
      "twitter:image",
      productImage
    );

    /*
     * =========================
     * CLEANUP
     * =========================
     *
     * نرجع عنوان الموقع الأساسي
     * عند مغادرة صفحة المنتج.
     */

    return () => {
      document.title =
        language === "ar"
          ? "كروكودايل للأحبار | طابعات وأحبار وتونر"
          : "Crocodile Print Solutions | Printers, Inks & Toners";

      const currentCanonical =
        document.querySelector(
          'link[rel="canonical"]'
        ) as HTMLLinkElement | null;

      if (currentCanonical) {
        currentCanonical.href =
          "https://crocodilehp.com/";
      }
    };
  }, [product, language]);

  /*
   * حفظ المنتج في Recently Viewed
   */
  useEffect(() => {
    if (product) {
      addViewed(product);
    }
  }, [product, addViewed]);

  /*
   * تقييمات المنتج المعتمدة
   */
  useEffect(() => {
    if (!product) return;

    async function loadReviews() {
      try {
        const q = query(
          collection(db, "reviews"),
          where("productId", "==", product!.id)
        );

        const snapshot = await getDocs(q);

        const list = snapshot.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as {
              name: string;
              review: string;
              rating: number;
              approved?: boolean;
            }),
          }))
          .filter((r) => r.approved);

        setReviews(list);
      } catch (error) {
        console.error(
          "Failed to load reviews",
          error
        );
      }
    }

    loadReviews();
  }, [product]);

  async function submitReview() {
    if (
      !product ||
      !reviewName.trim() ||
      !reviewText.trim() ||
      sendingReview
    )
      return;

    try {
      setSendingReview(true);

      await addDoc(collection(db, "reviews"), {
        name: reviewName.trim(),
        job: "",
        review: reviewText.trim(),
        rating: reviewRating,
        productId: product.id,
        approved: false,
        createdAt: serverTimestamp(),
      });

      setReviewSent(true);
      setReviewName("");
      setReviewText("");
      setReviewRating(5);
    } catch (error) {
      console.error(
        "Failed to submit review",
        error
      );
    } finally {
      setSendingReview(false);
    }
  }

  /*
   * رابط طلب المنتج عبر واتساب
   */
  const whatsappOrderUrl = product
    ? "https://wa.me/201025864809?text=" +
      encodeURIComponent(
        (language === "ar"
          ? "أهلاً، عايز أطلب المنتج ده:\n"
          : "Hi, I want to order this product:\n") +
          product.name +
          "\n" +
          product.price +
          " " +
          t.products.egp +
          "\nhttps://crocodilehp.com/product/" +
          product.id
      )
    : "#";

  /*
   * أثناء تحميل المنتجات
   */
  if (loading) {
    return (
      <section className="product-details">
        <div className="product-details-container">
          <div className="product-loading">
            Loading Product...
          </div>
        </div>
      </section>
    );
  }

  /*
   * بعد انتهاء التحميل:
   * لو المنتج غير موجود
   */
  if (!product) {
    return (
      <section className="product-details">
        <div className="product-details-container">
          <div className="product-not-found">
            <h2>
              Product Not Found
            </h2>

            <p>
              The product you are
              looking for does not
              exist.
            </p>
          </div>
        </div>
      </section>
    );
  }

  /*
   * متوسط التقييم من التقييمات المعتمدة فقط
   */
  const reviewsAverage = reviews.length
    ? reviews.reduce(
        (sum, r) => sum + Number(r.rating || 0),
        0
      ) / reviews.length
    : 0;

  /*
   * بيانات المنتج المنظمة لمحركات البحث
   */
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.image
      ? [product.image]
      : ["https://crocodilehp.com/logo.png"],
    description:
      product.description ||
      product.name +
        " - " +
        (product.brand || "") +
        " " +
        (product.category || ""),
    sku: String(product.id),
    brand: {
      "@type": "Brand",
      name: product.brand || "Crocodile",
    },
    offers: {
      "@type": "Offer",
      url:
        "https://crocodilehp.com/product/" +
        String(product.id),
      price: Number(product.price ?? 0),
      priceCurrency: "EGP",
      itemCondition: "https://schema.org/NewCondition",
      availability:
        Number(product.stock ?? 0) > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "كروكودايل للأحبار",
      },
    },
  };

  /*
   * لو المنتج موجود
   */

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
      />
      <section className="product-details">
        <div className="product-details-container">

          {/* =========================
              PRODUCT IMAGE
          ========================== */}

          <div className="details-gallery">

            <div className="main-image">

              <img
                src={
                  product.image ||
                  "https://via.placeholder.com/600x600?text=No+Image"
                }
                alt={
                  product.name ||
                  "Product"
                }
                loading="eager"
                decoding="async"
                width="600"
                height="600"
              />

            </div>

          </div>

          {/* =========================
              PRODUCT INFO
          ========================== */}

          <div className="details-info">

            <span className="brand">
              {product.brand ||
                "Unknown"}
            </span>

            <h1>
              {product.name ||
                "Unnamed Product"}
            </h1>

            {reviews.length > 0 && (
              <div className="rating">

                <FaStar />

                <span>
                  {reviewsAverage.toFixed(1)}
                </span>

              </div>
            )}

            <div className="price">

              <h2>
                {Number(
                  product.price ?? 0
                ).toLocaleString()}{" "}
                {t.products.egp}
              </h2>

              {Number(product.oldPrice ?? 0) >
                Number(product.price ?? 0) && (
                <span>
                  {Number(
                    product.oldPrice ?? 0
                  ).toLocaleString()}{" "}
                  {t.products.egp}
                </span>
              )}

            </div>

            <div
              className={`stock ${
                product.stock > 0
                  ? "available"
                  : "unavailable"
              }`}
            >
              {product.stock > 0
                ? "✔ " + t.product.available
                : "✖ " + t.product.unavailable}
            </div>

            {product.stock > 0 &&
              product.stock <= 3 && (
                <div className="low-stock">
                  {t.product.lowStock.replace(
                    "{count}",
                    String(product.stock)
                  )}
                </div>
              )}

            {/* =========================
                TRUST LINES
            ========================== */}

            <div className="product-reassurance">
              <span>{t.product.deliveryLine}</span>
              <span>{t.product.returnsLine}</span>
              <span>{t.product.paymentLine}</span>
            </div>

            {product.description?.trim() && (
              <p className="description">
                {product.description.trim()}
              </p>
            )}

            {/* =========================
                QUANTITY
            ========================== */}

            <div className="quantity-box">

              <button
                type="button"
                onClick={() => {
                  if (quantity > 1) {
                    setQuantity(
                      quantity - 1
                    );
                  }
                }}
                disabled={
                  quantity <= 1
                }
              >
                <FaMinus />
              </button>

              <span>
                {quantity}
              </span>

              <button
                type="button"
                onClick={() => {
                  if (
                    quantity < product.stock
                  ) {
                    setQuantity(
                      quantity + 1
                    );
                  }
                }}
                disabled={
                  product.stock <= 0 ||
                  quantity >=
                    product.stock
                }
              >
                <FaPlus />
              </button>

            </div>

            {/* =========================
                BUTTONS
            ========================== */}

            <div className="buttons">

              <button
                type="button"
                className="cart-btn"
                disabled={
                  product.stock <= 0
                }
                onClick={() => {

                  for (
                    let i = 0;
                    i < quantity;
                    i++
                  ) {
                    addToCart({
                      id: product.id,
                      name:
                        product.name,
                      image:
                        product.image,
                      price:
                        product.price,
                      brand:
                        product.brand,
                      category:
                        product.category,
                      stock:
                        product.stock,
                    });
                  }

                }}
              >
                <FaShoppingCart />

                {t.product.addToCart}
              </button>

              <button
                type="button"
                className="wish-btn"
                onClick={() =>
                  addToWishlist(
                    product
                  )
                }
              >
                <FaHeart />
              </button>

              <a
                className="whatsapp-order-btn"
                href={whatsappOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaWhatsapp />

                {t.product.orderWhatsApp}
              </a>

            </div>

            {/* =========================
                SPECIFICATIONS
            ========================== */}

            <div className="specs">

              <h3>
                {t.product.specifications}
              </h3>

              <ul>

                <li>
                  {t.product.brand} :{" "}
                  {product.brand || t.products.unknownBrand}
                </li>

                <li>
                  {t.product.category} :{" "}
                  {({
                    PRINTER: t.home.printers,
                    TONER: t.home.toners,
                    INK: t.home.ink,
                    RIBBON: t.home.ribbon,
                  } as Record<string, string>)[
                    String(product.category || "").toUpperCase()
                  ] ||
                    product.category ||
                    t.products.unknownBrand}
                </li>

                {reviews.length > 0 && (
                  <li>
                    {t.product.rating} :{" "}
                    {reviewsAverage.toFixed(1)}
                  </li>
                )}

                <li>
                  {t.product.availability} :{" "}
                  {product.stock > 0 ? t.product.available : t.product.unavailable}
                </li>

              </ul>

              {detailedSpecs.length > 0 && (
                <>
                  <ul className="specs-extra">
                    {(showAllSpecs
                      ? detailedSpecs
                      : detailedSpecs.slice(0, 3)
                    ).map((line, index) => (
                      <li key={index}>{line}</li>
                    ))}
                  </ul>

                  {detailedSpecs.length > 3 && (
                    <button
                      type="button"
                      className="specs-more-btn"
                      onClick={() =>
                        setShowAllSpecs(!showAllSpecs)
                      }
                      aria-expanded={showAllSpecs}
                    >
                      {showAllSpecs
                        ? t.product.lessSpecs
                        : t.product.moreSpecs}
                    </button>
                  )}
                </>
              )}

            </div>

          </div>

        </div>
      </section>

      {/* =========================
          CUSTOMER REVIEWS
      ========================== */}

      <section className="product-reviews">
        <div className="product-reviews-container">
          <h2>{t.product.customerReviews}</h2>

          {reviews.length === 0 ? (
            <p className="no-reviews">
              {t.product.noReviews}
            </p>
          ) : (
            <div className="reviews-list">
              {reviews.map((r) => (
                <div
                  className="review-card"
                  key={r.id}
                >
                  <div className="review-head">
                    <strong>{r.name}</strong>

                    <span className="review-stars">
                      {Array.from({
                        length: 5,
                      }).map((_, i) => (
                        <FaStar
                          key={i}
                          color={
                            i < r.rating
                              ? "#f5a623"
                              : "#dddddd"
                          }
                        />
                      ))}
                    </span>
                  </div>

                  <p>{r.review}</p>
                </div>
              ))}
            </div>
          )}

          <div className="review-form-box">
            <h3>{t.product.writeReview}</h3>

            {reviewSent ? (
              <p className="review-thanks">
                {t.product.reviewThanks}
              </p>
            ) : (
              <>
                <input
                  type="text"
                  placeholder={t.product.yourName}
                  value={reviewName}
                  onChange={(e) =>
                    setReviewName(e.target.value)
                  }
                  disabled={sendingReview}
                />

                <div className="review-rate-row">
                  {Array.from({
                    length: 5,
                  }).map((_, i) => (
                    <button
                      type="button"
                      key={i}
                      className="star-btn"
                      onClick={() =>
                        setReviewRating(i + 1)
                      }
                      aria-label={`${i + 1} stars`}
                    >
                      <FaStar
                        color={
                          i < reviewRating
                            ? "#f5a623"
                            : "#dddddd"
                        }
                      />
                    </button>
                  ))}
                </div>

                <textarea
                  placeholder={t.product.yourReview}
                  value={reviewText}
                  onChange={(e) =>
                    setReviewText(e.target.value)
                  }
                  disabled={sendingReview}
                  rows={4}
                />

                <button
                  type="button"
                  className="submit-product-review"
                  onClick={submitReview}
                  disabled={
                    sendingReview ||
                    !reviewName.trim() ||
                    !reviewText.trim()
                  }
                >
                  {t.product.submitReview}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* =========================
          RELATED PRODUCTS
      ========================== */}

      <RelatedProducts
        category={
          product.category
        }
        currentId={product.id}
      />

      {/* =========================
          RECENTLY VIEWED
      ========================== */}

      <RecentlyViewed />
    </>
  );
}

export default ProductDetails;