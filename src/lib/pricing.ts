import { EBOOK_BUNDLE_PAISE, EBOOK_SINGLE_PAISE } from "@/lib/ebook-access";

/** Server-side prices in paise. Never trust an amount from the client. */
export const ORDER_PRICES = {
    PRO: 9900,                        // ₹99 one-time, valid until boards end
    LNB_CHEMISTRY: 1900,              // ₹19 add-on
    EBOOK_SINGLE: EBOOK_SINGLE_PAISE, // ₹49 per Sidekick e-book
    EBOOK_BUNDLE: EBOOK_BUNDLE_PAISE, // ₹299 all e-books + Pro
} as const;

export type OrderPurchaseType = keyof typeof ORDER_PRICES;

export function isOrderPurchaseType(value: unknown): value is OrderPurchaseType {
    return typeof value === "string" && value in ORDER_PRICES;
}
