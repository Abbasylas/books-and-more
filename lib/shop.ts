// Imported by server components only, so the notes in shop.json stay out of the browser.
import shop from "@/data/shop.json";

/** The one place the WhatsApp number comes from: `whatsapp` in data/shop.json. */
export const WHATSAPP = shop.whatsapp;
export const INSTAGRAM = shop.instagram;
export const NAME = shop.name.en;

/** Set NEXT_PUBLIC_SITE_URL to the real address before going live. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
