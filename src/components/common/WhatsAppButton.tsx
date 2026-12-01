import { FaWhatsapp, FaFacebookF } from "react-icons/fa";
import { useStore } from "../../context/StoreContext";
import "../../styles/WhatsAppButton.css";

function WhatsAppButton() {
  const { settings } = useStore();

  const phone = settings.whatsapp
    ? settings.whatsapp.replace(/\D/g, "")
    : "";

  const message = encodeURIComponent(
    `Hello ${settings.storeName}, I'm interested in your products.`
  );

  const whatsappUrl = phone
    ? `https://wa.me/${phone}?text=${message}`
    : "";

  const facebook = (settings.facebook || "").trim();

  if (!whatsappUrl && !facebook) return null;

  return (
    <div className="floating-contact">
      {facebook && (
        <a
          href={facebook}
          className="floating-contact-btn facebook"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Facebook"
          title="Facebook"
        >
          <FaFacebookF />
        </a>
      )}

      {whatsappUrl && (
        <a
          href={whatsappUrl}
          className="whatsapp-button"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
          title="Chat with us on WhatsApp"
        >
          <span className="whatsapp-tooltip">
            Chat with us
          </span>

          <FaWhatsapp />
        </a>
      )}
    </div>
  );
}

export default WhatsAppButton;
