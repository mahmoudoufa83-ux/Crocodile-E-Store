import { useWishlist } from "../context/WishlistContext";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";
import "../styles/Cart.css";

function Wishlist() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <section className="cart-page">
      <div className="section-title">
        <span>{t.wishlist.title}</span>

        <h2>{t.wishlist.favourites}</h2>
      </div>

      <div className="cart-items">
        {wishlist.map((item) => (
          <div className="cart-item" key={item.id}>
            <img src={item.image} alt={item.name} />

            <div>
              <h3>{item.name}</h3>
              <p>
                {Number(item.price).toLocaleString()}{" "}
                {t.products.egp}
              </p>
            </div>

            <button
              className="remove-btn"
              onClick={() => removeFromWishlist(item.id)}
            >
              {t.wishlist.remove}
            </button>
          </div>
        ))}

        {wishlist.length === 0 && <h2>{t.wishlist.emptyTitle}</h2>}
      </div>
    </section>
  );
}

export default Wishlist;
