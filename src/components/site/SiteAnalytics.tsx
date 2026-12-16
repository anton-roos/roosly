"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import {
  trackButtonClick,
  trackNavigation,
  trackScrollDepth,
  trackSocialInteraction,
  trackTimeOnPage,
} from "@/lib/analytics";

const SCROLL_MARKS = [25, 50, 75, 100];

/**
 * Reports scroll depth, time on page, and clicks on anything marked
 * data-track="nav:…", "social:…" or "cta:…", so the pages themselves
 * can stay server components.
 */
export default function SiteAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    const page = pathname === "/" ? "home" : pathname.slice(1);
    const pending = [...SCROLL_MARKS];
    let seconds = 0;

    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const percent = Math.ceil((window.scrollY / scrollable) * 100);
      while (pending.length && percent >= pending[0]) {
        trackScrollDepth(pending.shift()!);
      }
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest("[data-track]") : null;
      const [kind, id] = target?.getAttribute("data-track")?.split(":") ?? [];
      if (!id) return;
      if (kind === "nav") trackNavigation("nav", id);
      else if (kind === "social") trackSocialInteraction(id, "click");
      else trackButtonClick(id, page);
    };

    const timer = setInterval(() => {
      seconds += 30;
      trackTimeOnPage(seconds, page);
    }, 30_000);

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick);
    return () => {
      clearInterval(timer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
    };
  }, [pathname]);

  return null;
}
