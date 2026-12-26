"use client";

import { useEffect } from "react";
import { siteConfig } from "../lib/site-config";

type Clarity = ((...args: unknown[]) => void) & { q?: IArguments[] };

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    clarity?: Clarity;
  }
}

export default function Analytics() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = siteConfig.analyticsTags;
    if (!tags) return;
    const { ga4, gtm, clarity, cloudflare, plausible } = tags;

    function load(src: string, setup?: (script: HTMLScriptElement) => void) {
      if (Array.from(document.scripts).some(script => script.src === src)) return;
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      setup?.(script);
      document.head.appendChild(script);
    }

    if (ga4) {
      load(`https://www.googletagmanager.com/gtag/js?id=${ga4}`, () => {
        window.dataLayer = window.dataLayer || [];
        window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
        window.gtag("js", new Date());
        window.gtag("config", ga4);
      });
    }
    if (gtm) {
      load(`https://www.googletagmanager.com/gtm.js?id=${gtm}`, () => {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      });
    }
    if (clarity) {
      load(`https://www.clarity.ms/tag/${clarity}`, () => {
        window.clarity = window.clarity || function () {
          const queue = window.clarity!;
          (queue.q = queue.q || []).push(arguments);
        };
      });
    }
    if (cloudflare) {
      load("https://static.cloudflareinsights.com/beacon.min.js", script => {
        script.setAttribute("data-cf-beacon", JSON.stringify({ token: cloudflare }));
      });
    }
    if (plausible?.domain && plausible.src) {
      let url: URL;
      try {
        url = new URL(plausible.src);
        if (url.protocol !== "https:") return;
      } catch {
        return;
      }
      load(url.href, script => script.setAttribute("data-domain", plausible.domain));
    }
  }, []);
  return null;
}
