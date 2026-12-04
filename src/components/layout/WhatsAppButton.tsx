import { useLocation } from "react-router-dom";

export default function WhatsAppButton() {
  const { pathname } = useLocation();
  const phoneNumber = import.meta.env.VITE_WHATSAPP_NUMBER ?? "";
  const message = import.meta.env.VITE_WHATSAPP_MESSAGE ?? "";

  const isCheckoutPage =
    pathname === "/checkout" || pathname.startsWith("/checkout/");

  if (isCheckoutPage || !/^\d+$/.test(phoneNumber)) {
    return null;
  }

  const messageQuery = message
    ? `?text=${encodeURIComponent(message)}`
    : "";

  return (
    <a
      href={`https://wa.me/${phoneNumber}${messageQuery}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact us on WhatsApp"
      title="Contact us on WhatsApp"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#128C4B] text-white shadow-lg transition-colors hover:bg-[#0e713d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-7 w-7"
        aria-hidden="true"
      >
        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .08 5.38.08 11.99c0 2.11.55 4.17 1.59 5.99L0 24l6.17-1.62a11.94 11.94 0 0 0 5.89 1.5h.01c6.6 0 11.98-5.38 11.98-11.99 0-3.2-1.25-6.2-3.53-8.46ZM12.07 21.85h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.73.98.99-3.64-.23-.37a9.92 9.92 0 0 1-1.52-5.24c0-5.46 4.44-9.9 9.9-9.9a9.84 9.84 0 0 1 7 2.9 9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.9 9.9Zm5.43-7.42c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.11 3.22 5.11 4.52.72.31 1.28.5 1.72.64.72.23 1.37.2 1.88.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35Z" />
      </svg>
    </a>
  );
}