"use client";

import { useEffect } from "react";

// Elements that fade and slide in as they scroll into view.
const SELECTOR = [
  "main > section",
  "main > div",
  ".feature-grid > li",
  ".interviews-section > *",
  ".option-grid > *",
  ".category-card",
  ".auth-layout > *",
].join(",");

const STAGGER_MS = 70;
const MAX_STAGGER_STEPS = 6;

const ScrollReveal = () => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0, rootMargin: "0px 0px -8% 0px" }
    );

    const tag = () => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (el.hasAttribute("data-reveal")) return;

        // Stagger siblings so grids cascade in rather than appearing at once.
        const index = el.parentElement
          ? Array.prototype.indexOf.call(el.parentElement.children, el)
          : 0;
        el.style.setProperty(
          "--reveal-delay",
          `${Math.min(index, MAX_STAGGER_STEPS) * STAGGER_MS}ms`
        );
        el.setAttribute("data-reveal", "");
        observer.observe(el);
      });
    };

    tag();

    // Pick up content rendered after navigation or data loading.
    const mutations = new MutationObserver(tag);
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
};

export default ScrollReveal;
