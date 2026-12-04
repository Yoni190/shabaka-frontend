import { useRef, useState } from "react";
import axios from "axios";
import { api } from "../../lib/axios";
import { useLocation } from "react-router-dom";

type Language = "en" | "ar";

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

const content = {
  en: {
    title: "Shabaka Support",
    open: "Open support chat",
    close: "Close support chat",
    newChat: "New conversation",
    welcome: "Hi! How can I help you today?",
    placeholder: "Type your question...",
    send: "Send",
    loading: "Thinking...",
    error: "Sorry, the connection failed. Please try again.",
    rateLimit: "Too many requests. Please wait a moment and try again.",
    retry: "Try again",
    questions: [
      "What networking equipment do you offer?",
      "How can I register my business?",
      "Where can I browse products?",
      "How can I contact support?",
    ],
  },
  ar: {
    title: "دعم Shabaka",
    open: "فتح محادثة الدعم",
    close: "إغلاق محادثة الدعم",
    newChat: "محادثة جديدة",
    welcome: "أهلًا بك! كيف أقدر أساعدك اليوم؟",
    placeholder: "اكتب سؤالك...",
    send: "إرسال",
    loading: "جارٍ التفكير...",
    error: "عذرًا، تعذر الاتصال. حاول مرة أخرى.",
    rateLimit: "أرسلت طلبات كثيرة. انتظر قليلًا ثم حاول مرة أخرى.",
    retry: "إعادة المحاولة",
    questions: [
      "ما أنواع معدات الشبكات المتوفرة؟",
      "كيف أسجل حسابًا لنشاطي التجاري؟",
      "أين أستطيع تصفح المنتجات؟",
      "كيف أتواصل مع فريق الدعم؟",
    ],
  },
} satisfies Record<
  Language,
  {
    title: string;
    open: string;
    close: string;
    newChat: string;
    welcome: string;
    placeholder: string;
    send: string;
    loading: string;
    error: string;
    rateLimit: string;
    retry: string;
    questions: string[];
  }
>;

export default function Chatbot() {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<"connection" | "rateLimit" | null>(null);
  const [failedMessage, setFailedMessage] = useState<string | null>(null);
  const requestInProgress = useRef(false);

  const text = content[language];
  const isCheckoutPage =
    pathname === "/checkout" || pathname.startsWith("/checkout/");

  async function requestReply(message: string) {
    if (requestInProgress.current) return;

    requestInProgress.current = true;
    setIsLoading(true);
    setError(null);
    setFailedMessage(null);

    try {
      const response = await api.post<{ reply: string }>(
        "/chat",
        { message },
        { timeout: 25000 },
      );

      if (
        typeof response.data.reply !== "string" ||
        !response.data.reply.trim()
      ) {
        throw new Error("Invalid chat response");
      }

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          text: response.data.reply,
        },
      ]);
    } catch (requestError) {
      const isRateLimited =
        axios.isAxiosError(requestError) &&
        requestError.response?.status === 429;

      setError(isRateLimited ? "rateLimit" : "connection");
      setFailedMessage(message);
    } finally {
      requestInProgress.current = false;
      setIsLoading(false);
    }
  }

  function sendMessage(value: string) {
    const message = value.trim();

    if (!message || requestInProgress.current) return;

    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", text: message },
    ]);
    setInput("");
    void requestReply(message);
  }

  function startNewConversation() {
    if (requestInProgress.current) return;

    setMessages([]);
    setInput("");
    setError(null);
    setFailedMessage(null);
  }

  if (isCheckoutPage) return null;

  return (
    <div className="fixed bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4.5rem)] right-[max(1rem,env(safe-area-inset-right))] z-40">
      {isOpen && (
        <section
          aria-label={text.title}
          dir={language === "ar" ? "rtl" : "ltr"}
          className="mb-3 flex h-[min(34rem,calc(100dvh-9rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          <header className="flex items-center justify-between gap-3 bg-slate-900 px-4 py-3 text-white">
            <div>
              <h2 className="font-semibold">{text.title}</h2>
              <button
                type="button"
                onClick={startNewConversation}
                className="text-xs text-slate-300 underline hover:text-white disabled:opacity-50"
                disabled={isLoading}
              >
                {text.newChat}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setLanguage((current) => (current === "en" ? "ar" : "en"))
                }
                className="rounded-md px-2 py-1 text-sm hover:bg-slate-700"
                aria-label={language === "en" ? "التبديل إلى العربية" : "Switch to English"}
              >
                {language === "en" ? "العربية" : "English"}
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={text.close}
                className="flex h-9 w-9 items-center justify-center rounded-md text-xl hover:bg-slate-700"
              >
                ×
              </button>
            </div>
          </header>

          <div
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4"
          >
            <p className="w-fit max-w-[85%] rounded-2xl bg-white px-4 py-2 text-sm text-slate-800 shadow-sm">
              {text.welcome}
            </p>

            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {text.questions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => sendMessage(question)}
                    className="rounded-full border border-blue-200 bg-white px-3 py-2 text-start text-xs text-blue-700 hover:bg-blue-50"
                    disabled={isLoading}
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {messages.map((message) => (
              <p
                key={message.id}
                dir="auto"
                className={
                  message.role === "user"
                    ? "ms-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl bg-blue-600 px-4 py-2 text-sm text-white"
                    : "w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl bg-white px-4 py-2 text-sm text-slate-800 shadow-sm"
                }
              >
                {message.text}
              </p>
            ))}

            {isLoading && (
              <p className="text-sm text-slate-500">{text.loading}</p>
            )}

            {error && (
              <div className="space-y-2 text-sm text-red-700" role="alert">
                <p>{error === "rateLimit" ? text.rateLimit : text.error}</p>

                {failedMessage && (
                  <button
                    type="button"
                    onClick={() => void requestReply(failedMessage)}
                    disabled={isLoading}
                    className="font-medium underline disabled:opacity-50"
                  >
                    {text.retry}
                  </button>
                )}
              </div>
            )}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage(input);
            }}
            className="flex gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={1000}
              aria-label={text.placeholder}
              placeholder={text.placeholder}
              dir="auto"
              disabled={isLoading || !!failedMessage}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-base outline-none focus:border-blue-600"
            />
            <button
              type="submit"
              disabled={isLoading || !!failedMessage || !input.trim()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {text.send}
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-label={isOpen ? text.close : text.open}
        aria-expanded={isOpen}
        className="ms-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-7 w-7"
          aria-hidden="true"
        >
          <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.7 8.7 0 0 1-3.6-.8L3 21l1.8-5.9a8.7 8.7 0 0 1-.8-3.6 8.5 8.5 0 0 1 17 0Z" />
          <path d="M8 11.5h.01M12.5 11.5h.01M17 11.5h.01" />
        </svg>
      </button>
    </div>
  );
}