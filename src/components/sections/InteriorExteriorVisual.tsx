"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { assetPath } from "@/lib/site";

/**
 * Displays the exact uploaded animated GIF (`interior-exterior-upload.gif`)
 * inside the "3D Interior & Exterior" service card using an unoptimized `<img>`
 * so all native frames, colors, timing, and continuous looping are preserved,
 * paired with a subtle GSAP 3D perspective tilt on hover.
 */
export function InteriorExteriorVisual({
  alt,
  src = "img/interior-exterior-upload.gif",
}: {
  alt: string;
  src?: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const frame = frameRef.current;
    if (!stage || !frame) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        motionOk: "(prefers-reduced-motion: no-preference)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { reduceMotion } = context.conditions ?? {};
        if (reduceMotion) return;

        const rxTo = gsap.quickTo(frame, "rotateX", { duration: 0.45, ease: "power2.out" });
        const ryTo = gsap.quickTo(frame, "rotateY", { duration: 0.45, ease: "power2.out" });
        const scaleTo = gsap.quickTo(frame, "scale", { duration: 0.45, ease: "power2.out" });

        const onPointerMove = (e: PointerEvent) => {
          const rect = stage.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          ryTo(nx * 10);
          rxTo(-ny * 8);
          scaleTo(1.03);
        };

        const onPointerLeave = () => {
          rxTo(0);
          ryTo(0);
          scaleTo(1);
        };

        stage.addEventListener("pointermove", onPointerMove);
        stage.addEventListener("pointerleave", onPointerLeave);

        return () => {
          stage.removeEventListener("pointermove", onPointerMove);
          stage.removeEventListener("pointerleave", onPointerLeave);
        };
      }
    );

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-white [perspective:900px]"
    >
      <div
        ref={frameRef}
        className="relative h-full w-full will-change-transform [transform-style:preserve-3d]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={assetPath(src)}
          alt={alt}
          loading="eager"
          decoding="async"
          className="h-full w-full object-contain object-center"
        />
      </div>
    </div>
  );
}
