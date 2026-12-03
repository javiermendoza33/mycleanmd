"use client";
/**
 * Google Analytics 4 for thelabomethod.com + thelaboclinic.com (Oct 26 2026, Javier: "add this to my dashboard of websites").
 * Loads only when NEXT_PUBLIC_LABO_GA_ID (G-XXXXXXX) is set in Vercel, so it is a no-op until the GA4 property exists.
 * Health-privacy line: never runs on telehealth program pages or the contact/intake form (HHS tracking-technology
 * guidance), and sends no ad signals. Page views are sent by hand on each client-side navigation.
 */
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
const noop = () => () => {};

// Dec 2 2026 (Javier: "lets setup thelaboclinic.com to watch clicks"): one app serves two companies, so each host gets its own
// GA4 property. thelaboclinic.com → NEXT_PUBLIC_LABO_CLINIC_GA_ID; every other host (thelabomethod.com) → NEXT_PUBLIC_LABO_GA_ID.
// Until the clinic ID is set the clinic keeps using the shared tag, so nothing goes dark. The host is read in the browser
// (the layout stays static); the tag loads after hydration either way (afterInteractive).
const SHARED_ID = process.env.NEXT_PUBLIC_LABO_GA_ID;
const CLINIC_ID = process.env.NEXT_PUBLIC_LABO_CLINIC_GA_ID;
const idFor = (host: string) => (/(^|\.)thelaboclinic\.com$/.test(host) && CLINIC_ID) || SHARED_ID || "";
const BLOCKED = /^\/(programs|contact|start|intake|portal|auth|join|booking|quiz|clinic|provider)(\/|$)/;   // Nov 23 2026: no tag on any page where someone is a patient, signs in, books or answers health questions

declare global { interface Window { gtag?: (...a: unknown[]) => void } }

export default function LaboAnalytics() {
  const path = usePathname() || "/";
  const GA_ID = useSyncExternalStore(noop, () => idFor(location.hostname), () => "");   // "" on the server, the host's ID after hydration
  const off = !GA_ID || BLOCKED.test(path);
  const landing = useRef<string | null>(null);   // the inline snippet sends the landing page view; this sends the later navigations only
  useEffect(() => {
    if (landing.current === null) { landing.current = path; return; }
    if (off || !window.gtag || path === landing.current) return;
    landing.current = "\u0000";                     // after the first real navigation, every path change counts (incl. back to the landing page)
    window.gtag("event", "page_view", { page_path: path, page_location: location.href, page_title: document.title });
  }, [path, off]);
  // Clicks worth counting (no personal data in any field): Book → Vagaro, call, email, directions, shop bag, other outbound links.
  useEffect(() => {
    if (!GA_ID) return;
    const onClick = (e: MouseEvent) => {
      if (!window.gtag || BLOCKED.test(location.pathname)) return;
      const el = (e.target as Element | null)?.closest?.("a,button") as HTMLAnchorElement | HTMLButtonElement | null; if (!el) return;
      const href = el instanceof HTMLAnchorElement ? el.getAttribute("href") || "" : "";
      const label = (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60);
      let name = "";
      if (href.startsWith("tel:")) name = "call_click";
      else if (href.startsWith("mailto:")) name = "email_click";
      else if (/vagaro\.com/i.test(href) || /\b(book|reserve)\b/i.test(label)) name = "book_click";
      else if (/google\.[a-z.]+\/maps|maps\.apple\.com|goo\.gl\/maps/i.test(href)) name = "directions_click";
      else if (/\b(add to bag|checkout)\b/i.test(label)) name = "shop_click";
      else if (/^https?:\/\//i.test(href) && !href.includes(location.hostname)) name = "outbound_click";
      if (!name) return;
      window.gtag("event", name, { link_text: label, link_url: href.startsWith("tel:") || href.startsWith("mailto:") ? href.split(":")[0] : href.slice(0, 200), page_path: location.pathname });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [GA_ID]);
  if (!GA_ID) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="labo-ga" strategy="afterInteractive">{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        window.gtag = gtag;
        gtag('js', new Date());
        gtag('config', '${GA_ID}', { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
        if (!new RegExp(${JSON.stringify(BLOCKED.source)}).test(location.pathname))
          gtag('event', 'page_view', { page_path: location.pathname, page_location: location.href, page_title: document.title });
      `}</Script>
    </>
  );
}
