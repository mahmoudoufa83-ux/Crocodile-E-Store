import "../styles/Cart.css";

import {
  FaPlus,
  FaMinus,
  FaTrash,
  FaShoppingCart,
} from "react-icons/fa";

import { Link } from "react-router-dom";

import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";

function Cart() {
  const { language } = useLanguage();
  const t = translations[language];

  const {

    cart,

    removeFromCart,

    increaseQuantity,

    decreaseQuantity,

    clearCart,

    totalItems,

    totalPrice,

  } = useCart();

  return (

    <section className="cart-page">

      <div className="section-title">

        <span>{t.cart.title}</span>

        <h2>{t.cart.yourCart}</h2>

      </div>

      {

        cart.length === 0 ? (

          <div className="empty-cart">

            <FaShoppingCart size={55} />

            <h2>{t.cart.emptyTitle}</h2>

            <p>

              {t.cart.emptyMessage}

            </p>

          </div>

        ) : (

          <>

            <div className="cart-items">

              {

                cart.map((item)=>(

                  <div

                    className="cart-item"

                    key={item.id}

                  >

                    <img

                      src={item.image}

                      alt={item.name}

                    />

                    <div className="cart-info">

                      <h3>

                        {item.name}

                      </h3>

                      <p>

                        {item.brand}

                      </p>

                      <h4>

                        {Number(item.price).toLocaleString()}{" "}
                        {t.products.egp}

                      </h4>

                    </div>

                    <div className="quantity-controller">

                      <button

                        onClick={()=>

                          decreaseQuantity(item.id)

                        }

                      >

                        <FaMinus />

                      </button>

                      <span>

                        {item.quantity}

                      </span>

                      <button

                        onClick={()=>

                          increaseQuantity(item.id)

                        }

                      >

                        <FaPlus />

                      </button>

                    </div>

                    <div className="item-total">

                      {(item.price * item.quantity).toLocaleString()} {t.products.egp}

                    </div>

                    <button

                      className="remove-btn"

                      onClick={()=>

                        removeFromCart(item.id)

                      }

                    >

                      <FaTrash />

                    </button>

                  </div>

                ))

              }

            </div>

            <div className="cart-summary">

              <h3>

                {t.cart.summary}

              </h3>

              <div className="summary-row">

                <span>{t.cart.totalItems}</span>

                <strong>{totalItems}</strong>

              </div>

              <div className="summary-row">

                <span>{t.cart.totalPrice}</span>

                <strong>

                  {totalPrice.toLocaleString()} {t.products.egp}

                </strong>

              </div>

              <p className="cart-note" style={{ fontSize: "13px", opacity: 0.85 }}>
                {t.cart.codNote}
              </p>

              <button

                className="clear-btn"

                onClick={clearCart}

              >

                {t.cart.clear}

              </button>

              <Link
                to="/checkout"
                className="checkout-btn"
              >

                {t.cart.checkout}

              </Link>

            </div>

          </>

        )

      }

    </section>

  );

}

export default Cart;