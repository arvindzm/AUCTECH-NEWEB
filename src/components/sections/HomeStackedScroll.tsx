"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Applies an Azurio-style stacked-section scroll transition to Homepage sections
 * marked with `data-stack-section`. Long sections scroll naturally until their bottom
 * reaches the viewport bottom before pinning, so the next section slides upward over them.
 */
export function HomeStackedScroll({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    ScrollTrigger.config({ ignoreMobileResize: true });

    const sections = Array.from(
      container.querySelectorAll<HTMLElement>(":scope > [data-stack-section]")
    );
    if (sections.length < 2) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        motionOk: "(prefers-reduced-motion: no-preference)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { reduceMotion } = context.conditions ?? {};
        if (reduceMotion) return;

        sections.forEach((el, index) => {
          gsap.set(el, {
            position: "relative",
            zIndex: (index + 1) * 10,
          });

          if (index >= sections.length - 1) return;
          const nextEl = sections[index + 1];

          // Pin only once the section is ready to be covered (full tall sections remain scrollable)
          ScrollTrigger.create({
            trigger: el,
            start: () =>
              el.offsetHeight <= window.innerHeight ? "top top" : "bottom bottom",
            endTrigger: nextEl,
            end: "top top",
            pin: true,
            pinSpacing: false,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          });

          // Subtle depth recede as the incoming section slides upward to cover this section
          gsap.to(el, {
            scale: 0.965,
            opacity: 0.86,
            transformOrigin: "50% 80%",
            ease: "none",
            scrollTrigger: {
              trigger: nextEl,
              start: "top bottom",
              end: "top top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        });

        ScrollTrigger.refresh();
      }
    );

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative overflow-x-clip bg-[#120020]">
      {children}
    </div>
  );
}
