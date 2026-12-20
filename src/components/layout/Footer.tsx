import "../../styles/Footer.css";

import {
  FaFacebookF,
  FaInstagram,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaDirections,
} from "react-icons/fa";

import { useStore } from "../../context/StoreContext";
import { useLanguage } from "../../context/LanguageContext";
import { translations } from "../../translations";

function Footer() {
  const { language } = useLanguage();
  const t = translations[language];
  const { settings } = useStore();

  const googleMapsUrl =
    "https://goo.gl/maps/p5ocqjCqVuPh6tpb7";

  return (
    <footer className="footer" id="contact">
      <div className="footer-container">

        {/* =========================
            STORE INFORMATION
        ========================== */}

        <div className="footer-col">

          {settings.logo ? (
            <img
              src={settings.logo}
              alt="Logo"
              style={{
                width: "70px",
                height: "70px",
                objectFit: "cover",
                borderRadius: "50%",
                marginBottom: "15px",
              }}
            />
          ) : null}

          <h2>{settings.storeName}</h2>

          <p>
            {t.footer.tagline}
          </p>

          {/* =========================
              SOCIAL MEDIA
          ========================== */}

          <div className="socials">

            {settings.facebook && (
              <a
                href={settings.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <FaFacebookF />
              </a>
            )}

            {settings.instagram && (
              <a
                href={settings.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <FaInstagram />
              </a>
            )}

          </div>
        </div>

        {/* =========================
            QUICK LINKS
        ========================== */}

        <div className="footer-col">

          <h3>{t.footer.quickLinks}</h3>

          <ul>

            <li>
              <a href="/">{t.navbar.home}</a>
            </li>

            <li>
              <a href="/products">{t.navbar.products}</a>
            </li>

            <li>
              <a href="/#categories">
                {t.navbar.categories}
              </a>
            </li>

            <li>
              <a href="/#wholesale">
                {t.navbar.about}
              </a>
            </li>

            <li>
              <a href="/#contact">{t.navbar.contact}</a>
            </li>

          </ul>
        </div>

        {/* =========================
            CUSTOMER SERVICE
        ========================== */}

        <div className="footer-col">

          <h3>{t.footer.customerService}</h3>

          <ul>

            <li>
              <a href="/about">{t.footer.about}</a>
            </li>

            <li>
              <a href="/track">
                {t.footer.trackOrder}
              </a>
            </li>

            <li>
              <a href="/returns">
                {t.footer.returnsRefunds}
              </a>
            </li>

            <li>
              <a href="/terms">
                {t.footer.termsConditions}
              </a>
            </li>

            <li>
              <a href="/privacy">{t.footer.privacyPolicy}</a>
            </li>

            <li>
              <a href="/returns#shipping">
                {t.footer.shipping}
              </a>
            </li>

          </ul>
        </div>

        {/* =========================
            CONTACT
        ========================== */}

        <div className="footer-col">

          <h3>{t.footer.contactTitle}</h3>

          <p>
            <FaPhoneAlt />{" "}
            {settings.phone || "+20 100 000 0000"}
          </p>

          <p>
            <FaEnvelope />{" "}
            {settings.adminEmail}
          </p>

          <div className="footer-location">

            <p className="location-text">
              <FaMapMarkerAlt />
              <span>
                {settings.address || "Cairo, Egypt"}
              </span>
            </p>

            <a
              className="directions-btn"
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Get Directions to our location"
            >
              <FaDirections />
              <span>{t.footer.getDirections}</span>
            </a>

          </div>

          {settings.whatsapp && (
            <p>
              WhatsApp :{" "}
              {settings.whatsapp}
            </p>
          )}

        </div>

      </div>

      {/* =========================
          FOOTER BOTTOM
      ========================== */}

      <div className="footer-bottom">
        © {new Date().getFullYear()}{" "}
        {settings.storeName}. {t.footer.rights}
      </div>

    </footer>
  );
}

export default Footer;