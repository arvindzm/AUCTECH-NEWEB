"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(CustomEase);

const GRAVITY_EASE_ID = "auctech-gravity-drop";

/**
 * Applies a one-time, gravity-inspired falling drop animation to the existing
 * elements inside the Services page Hero section on initial mount/load.
 * Preserves all native layout, typography, spacing, and reduced-motion preferences.
 */
export function ServicesHeroGravity({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (!CustomEase.get(GRAVITY_EASE_ID)) {
      CustomEase.create(
        GRAVITY_EASE_ID,
        "M0,0 C0.12,0 0.25,0.08 0.38,0.34 0.52,0.64 0.64,0.92 0.74,1 0.80,0.945 0.87,0.945 0.93,1 0.965,0.985 0.985,0.985 1,1"
      );
    }

    const heroSection = root.querySelector("section");
    if (!heroSection) return;

    const breadcrumb = heroSection.querySelector<HTMLElement>('nav[aria-label="Breadcrumb"]');
    const heading = heroSection.querySelector<HTMLElement>("h1");
    const eyebrow =
      heading?.previousElementSibling instanceof HTMLElement
        ? heading.previousElementSibling
        : null;
    const subtitle =
      heading?.nextElementSibling instanceof HTMLElement &&
      heading.nextElementSibling.tagName === "P"
        ? heading.nextElementSibling
        : null;
    const decoBox = heroSection.querySelector<HTMLElement>(
      ':scope > div[aria-hidden].rounded-\\[3rem\\]'
    );
    const rainBoxes = Array.from(
      root.querySelectorAll<HTMLElement>("[data-rain-box]")
    );

    const foregroundTargets: { el: HTMLElement; rotSign: number }[] = [];
    if (breadcrumb) foregroundTargets.push({ el: breadcrumb, rotSign: -1 });
    if (eyebrow) foregroundTargets.push({ el: eyebrow, rotSign: 1 });
    if (heading) foregroundTargets.push({ el: heading, rotSign: -1 });
    if (subtitle) foregroundTargets.push({ el: subtitle, rotSign: 1 });

    if (foregroundTargets.length === 0) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 1024px)",
        isTablet: "(min-width: 640px) and (max-width: 1023px)",
        isMobile: "(max-width: 639px)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { isDesktop, isTablet, reduceMotion } = context.conditions ?? {};
        if (reduceMotion) return;

        const dropY = isDesktop ? -125 : isTablet ? -105 : -85;
        const rotAngle = isDesktop ? 2.8 : isTablet ? 2.2 : 1.8;
        const duration = isDesktop ? 0.95 : 0.88;
        const staggerStep = 0.095;

        const tl = gsap.timeline({
          defaults: {
            ease: GRAVITY_EASE_ID,
            duration,
          },
        });

        foregroundTargets.forEach(({ el, rotSign }, index) => {
          tl.from(
            el,
            {
              y: dropY,
              opacity: 0,
              rotation: rotSign * rotAngle,
              transformOrigin: "50% 50%",
              willChange: "transform, opacity",
              clearProps: "transform,opacity,willChange",
            },
            index * staggerStep
          );
        });

        if (decoBox && window.getComputedStyle(decoBox).display !== "none") {
          tl.from(
            decoBox,
            {
              y: dropY - 25,
              opacity: 0,
              rotation: "-=5",
              willChange: "transform, opacity",
              clearProps: "transform,opacity,willChange",
            },
            0.06
          );
        }

        if (rainBoxes.length > 0) {
          // Independent per-box 2D scatter & gravity parameters across full hero width
          const boxSpecs = [
            { y: -320, x: -135, rot: -78, delay: 0.12, dur: 1.18 },
            { y: -390, x: 110, rot: 86, delay: 0.27, dur: 1.32 },
            { y: -275, x: -65, rot: -54, delay: 0.18, dur: 1.08 },
            { y: -420, x: 145, rot: 94, delay: 0.42, dur: 1.38 },
            { y: -350, x: -140, rot: -88, delay: 0.34, dur: 1.24 },
            { y: -295, x: 75, rot: 62, delay: 0.54, dur: 1.12 },
            { y: -375, x: -95, rot: -72, delay: 0.22, dur: 1.28 },
            { y: -405, x: 125, rot: 82, delay: 0.48, dur: 1.34 },
            { y: -285, x: -115, rot: -64, delay: 0.62, dur: 1.10 },
            { y: -360, x: 88, rot: 74, delay: 0.38, dur: 1.22 },
            { y: -330, x: -78, rot: -80, delay: 0.57, dur: 1.16 },
          ];

          const yScale = isDesktop ? 1 : isTablet ? 0.78 : 0.6;
          const xScale = isDesktop ? 1 : isTablet ? 0.65 : 0.42;
          const rotScale = isDesktop ? 1 : isTablet ? 0.85 : 0.68;

          rainBoxes.forEach((box, idx) => {
            const spec = boxSpecs[idx % boxSpecs.length];
            const yStart = Math.round(spec.y * yScale);
            const xStart = Math.round(spec.x * xScale);
            const rotStart = Math.round(spec.rot * rotScale);
            const dur = spec.dur;

            // Smooth vertical gravity fall + subtle settling bounce (clears all transforms once settled)
            gsap.from(box, {
              y: yStart,
              duration: dur,
              delay: spec.delay,
              ease: GRAVITY_EASE_ID,
              willChange: "transform, opacity",
              clearProps: "transform,opacity,willChange",
            });

            // Quick fade-in near top so boxes remain smoothly visible throughout the fall
            gsap.from(box, {
              opacity: 0,
              duration: 0.24,
              delay: spec.delay,
              ease: "power1.out",
            });

            // Horizontal scatter & free rotation settle smoothly onto random resting angles
            gsap.from(box, {
              x: xStart,
              rotation: rotStart,
              transformOrigin: "50% 50%",
              duration: dur * 0.94,
              delay: spec.delay,
              ease: "power2.out",
            });
          });
        }
      }
    );

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative overflow-hidden [&>section]:pb-56 sm:[&>section]:pb-44 lg:[&>section]:pb-44"
    >
      {children}
    </div>
  );
}
