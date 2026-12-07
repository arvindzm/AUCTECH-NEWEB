"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { assetPath } from "@/lib/site";

/**
 * Converts the uploaded `web-design-animated.jpg` into a multi-layered 3D extruded
 * diorama inside a perspective studio stage with a 3D floor grid, physical slab
 * thickness, Z-separated floating code layers, spotlight glare, and 3D showcase orbit.
 */
export function WebDesignAnimatedVisual({ alt }: { alt: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const frontLayerRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const cube = cubeRef.current;
    const tilt = tiltRef.current;
    if (!stage || !cube || !tilt) return;

    const chips = Array.from(stage.querySelectorAll<HTMLElement>("[data-wd-chip]"));
    const mm = gsap.matchMedia();

    mm.add(
      {
        motionOk: "(prefers-reduced-motion: no-preference)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { reduceMotion } = context.conditions ?? {};
        if (reduceMotion) return;

        // Smooth 3D entrance
        gsap.from(tilt, {
          opacity: 0,
          y: 22,
          scale: 0.88,
          rotateX: 16,
          duration: 0.9,
          ease: "power3.out",
          clearProps: "opacity,y",
        });

        // Distinct 3D showcase orbit so physical slab thickness & Z-depth are always visible
        gsap.fromTo(
          cube,
          { rotateY: -13, rotateX: 5, y: 3 },
          {
            rotateY: 13,
            rotateX: 10,
            y: -4,
            duration: 4.2,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            transformPerspective: 1000,
            transformOrigin: "50% 50%",
          }
        );

        // Floor shadow shifts subtly with 3D orbit
        if (shadowRef.current) {
          gsap.fromTo(
            shadowRef.current,
            { x: -12, scaleX: 0.92, opacity: 0.55 },
            {
              x: 12,
              scaleX: 1.04,
              opacity: 0.75,
              duration: 4.2,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }
          );
        }

        // Glare sweep synced across the 3D front face
        if (glareRef.current) {
          gsap.fromTo(
            glareRef.current,
            { xPercent: -140, opacity: 0 },
            {
              xPercent: 180,
              opacity: 0.45,
              duration: 2.2,
              ease: "power2.inOut",
              repeat: -1,
              repeatDelay: 2.8,
            }
          );
        }

        // Independent Z-plane float for the 3D foreground chips
        chips.forEach((chip, i) => {
          gsap.to(chip, {
            y: -6 - (i % 2) * 4,
            duration: 2.2 + i * 0.45,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay: i * 0.25,
          });
        });

        // Interactive mouse/pointer 3D tilt + foreground Z-parallax
        const rxTo = gsap.quickTo(tilt, "rotateX", { duration: 0.4, ease: "power2.out" });
        const ryTo = gsap.quickTo(tilt, "rotateY", { duration: 0.4, ease: "power2.out" });
        const scaleTo = gsap.quickTo(tilt, "scale", { duration: 0.4, ease: "power2.out" });
        const fxTo = frontLayerRef.current
          ? gsap.quickTo(frontLayerRef.current, "x", { duration: 0.4, ease: "power2.out" })
          : null;
        const fyTo = frontLayerRef.current
          ? gsap.quickTo(frontLayerRef.current, "y", { duration: 0.4, ease: "power2.out" })
          : null;

        const onPointerMove = (e: PointerEvent) => {
          const rect = stage.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          ryTo(nx * 22);
          rxTo(-ny * 14);
          scaleTo(1.05);
          fxTo?.(nx * 16);
          fyTo?.(ny * 12);
        };

        const onPointerLeave = () => {
          rxTo(0);
          ryTo(0);
          scaleTo(1);
          fxTo?.(0);
          fyTo?.(0);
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
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#340b5c_0%,#1b0436_58%,#0d011c_100%)] [perspective:1000px]"
    >
      {/* 3D Perspective Studio Floor Grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[-20%] -bottom-8 h-32 origin-bottom [transform:rotateX(68deg)] bg-[linear-gradient(rgba(230,0,122,0.22)_1px,transparent_1px),linear-gradient(90deg,rgba(230,0,122,0.22)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]"
      />

      {/* Ambient Magenta/Cyan Studio Backlight */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 m-auto h-44 w-56 rounded-full bg-[radial-gradient(circle,rgba(230,0,122,0.38)_0%,rgba(56,189,248,0.18)_52%,transparent_75%)] blur-xl"
      />

      {/* 3D Floor Shadow */}
      <div
        ref={shadowRef}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-2 mx-auto h-3.5 w-40 rounded-full bg-black/75 blur-md"
      />

      {/* Interactive Pointer 3D Tilt Wrapper */}
      <div
        ref={tiltRef}
        className="relative z-10 flex h-full w-full items-center justify-center [transform-style:preserve-3d]"
      >
        {/* 3D Extruded Slab Object */}
        <div
          ref={cubeRef}
          className="relative h-[78%] w-[78%] will-change-transform [transform-style:preserve-3d]"
        >
          {/* Back 3D Depth Plate (creates real physical slab thickness) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-2xl border border-[#E6007A]/35 bg-[#120024] [transform:translateZ(-14px)] shadow-[0_20px_35px_rgba(0,0,0,0.65)]"
          />

          {/* 3D Extruded Bottom Edge */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-1.5 -bottom-[10px] h-[10px] origin-top rounded-b-xl bg-gradient-to-b from-[#6d28d9] to-[#2e1065] opacity-90 [transform:rotateX(-78deg)]"
          />

          {/* 3D Extruded Left & Right Bevel Edges */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-2 -left-[8px] w-[8px] origin-right rounded-l-lg bg-gradient-to-r from-[#4c1d95] to-[#7c3aed] opacity-85 [transform:rotateY(-78deg)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-2 -right-[8px] w-[8px] origin-left rounded-r-lg bg-gradient-to-l from-[#be185d] to-[#e6007a] opacity-85 [transform:rotateY(78deg)]"
          />

          {/* Main Front 3D Face with Uploaded Image */}
          <div className="relative h-full w-full overflow-hidden rounded-2xl border-2 border-white/85 bg-white shadow-[0_14px_30px_rgba(13,1,28,0.65)] [transform:translateZ(0px)]">
            <Image
              src={assetPath("img/web-design-animated.jpg")}
              alt={alt}
              fill
              sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw"
              className="object-contain object-center p-1"
              priority
            />

            {/* Illuminated Monitor Screen Glow Pulse */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-[12%] top-[14%] h-[42%] rounded-md bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.16),transparent_70%)] mix-blend-screen"
            />

            {/* Dynamic 3D Specular Glare Sweep */}
            <div
              ref={glareRef}
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent opacity-0"
            />
          </div>

          {/* Forward Z-Plane Pop-Out 3D Elements */}
          <div
            ref={frontLayerRef}
            aria-hidden
            className="pointer-events-none absolute inset-0 [transform:translateZ(26px)]"
          >
            <span
              data-wd-chip
              className="absolute -left-3 top-3 rounded-lg border border-white/30 bg-[#150024]/90 px-2 py-0.5 font-mono text-[10px] font-bold text-[#38bdf8] shadow-[0_8px_16px_rgba(0,0,0,0.45)] backdrop-blur-sm"
            >
              &lt;UI/&gt;
            </span>
            <span
              data-wd-chip
              className="absolute -right-3 bottom-4 rounded-lg border border-[#E6007A]/40 bg-[#280146]/90 px-2 py-0.5 font-mono text-[10px] font-bold text-[#f472b6] shadow-[0_8px_16px_rgba(0,0,0,0.45)] backdrop-blur-sm"
            >
              3D_WEB
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
