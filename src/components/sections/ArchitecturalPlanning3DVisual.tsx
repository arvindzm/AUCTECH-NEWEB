"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

/**
 * Pure CSS 3D + GSAP two-story modern architectural cutaway house model
 * for the "Architectural Planning" service card on `/service`.
 * Ground story spans Z = 0..42px, upper cutaway deck sits at Z = 42px..78px
 * with glass balustrades, warm-lit windows, furniture, garden strip, and pergola.
 */
export function ArchitecturalPlanning3DVisual() {
  const stageRef = useRef<HTMLDivElement>(null);
  const pointerTiltRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const groundStoryRef = useRef<HTMLDivElement>(null);
  const upperStoryRef = useRef<HTMLDivElement>(null);
  const parallaxHudRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const pointerTilt = pointerTiltRef.current;
    const camera = cameraRef.current;
    if (!stage || !pointerTilt || !camera) return;

    const badges = Array.from(stage.querySelectorAll<HTMLElement>("[data-arch-float]"));
    const mm = gsap.matchMedia();

    mm.add(
      {
        motionOk: "(prefers-reduced-motion: no-preference)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { reduceMotion } = context.conditions ?? {};
        if (reduceMotion) return;

        // 1. Staged architectural emergence (clearProps restores exact CSS translateZ)
        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro.from(pointerTilt, {
          opacity: 0,
          scale: 0.88,
          y: 16,
          duration: 0.75,
          clearProps: "opacity,y",
        });

        if (groundStoryRef.current) {
          intro.from(
            groundStoryRef.current,
            {
              opacity: 0,
              z: -16,
              duration: 0.65,
              clearProps: "transform,opacity",
            },
            "-=0.45"
          );
        }

        if (upperStoryRef.current) {
          intro.from(
            upperStoryRef.current,
            {
              opacity: 0,
              z: -20,
              duration: 0.7,
              clearProps: "transform,opacity",
            },
            "-=0.4"
          );
        }

        // 2. Smooth 3D camera orbit & subtle zoom-in/zoom-out
        gsap.fromTo(
          camera,
          { rotateX: 54, rotateZ: -41, scale: 0.96 },
          {
            rotateX: 59,
            rotateZ: -31,
            scale: 1.03,
            duration: 5.4,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          }
        );

        // 3. Floor shadow synced with orbit
        if (shadowRef.current) {
          gsap.fromTo(
            shadowRef.current,
            { x: -10, scaleX: 0.94, opacity: 0.45 },
            {
              x: 10,
              scaleX: 1.04,
              opacity: 0.65,
              duration: 5.4,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }
          );
        }

        // 4. Floating blueprint HUD callouts
        badges.forEach((badge, i) => {
          gsap.to(badge, {
            y: -5 - (i % 2) * 3,
            duration: 2.5 + i * 0.4,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay: i * 0.3,
          });
        });

        // 5. Interactive mouse/pointer 3D tilt + layered parallax
        const rxTo = gsap.quickTo(pointerTilt, "rotateX", { duration: 0.45, ease: "power2.out" });
        const ryTo = gsap.quickTo(pointerTilt, "rotateY", { duration: 0.45, ease: "power2.out" });
        const scaleTo = gsap.quickTo(pointerTilt, "scale", { duration: 0.45, ease: "power2.out" });
        const hxTo = parallaxHudRef.current
          ? gsap.quickTo(parallaxHudRef.current, "x", { duration: 0.45, ease: "power2.out" })
          : null;
        const hyTo = parallaxHudRef.current
          ? gsap.quickTo(parallaxHudRef.current, "y", { duration: 0.45, ease: "power2.out" })
          : null;

        const onPointerMove = (e: PointerEvent) => {
          const rect = stage.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          ryTo(nx * 16);
          rxTo(-ny * 12);
          scaleTo(1.06);
          hxTo?.(nx * 14);
          hyTo?.(ny * 10);
        };

        const onPointerLeave = () => {
          rxTo(0);
          ryTo(0);
          scaleTo(1);
          hxTo?.(0);
          hyTo?.(0);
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
      aria-label="3D Architectural Planning Floor Plan and Cutaway Model"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_45%_35%,#94a3b8_0%,#475569_55%,#1e293b_100%)] [perspective:1100px]"
    >
      {/* Subtle Architectural Blueprint Grid Backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]"
      />

      {/* Ambient Studio Shadow */}
      <div
        ref={shadowRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 m-auto h-36 w-56 translate-y-11 rounded-full bg-slate-950/50 blur-2xl"
      />

      {/* Pointer Interactive 3D Wrapper */}
      <div
        ref={pointerTiltRef}
        className="relative flex h-full w-full items-center justify-center [transform-style:preserve-3d]"
      >
        {/* Isometric 2-Story Cutaway House Model */}
        <div
          ref={cameraRef}
          className="relative h-[138px] w-[198px] translate-y-7 will-change-transform [transform-style:preserve-3d] [transform:rotateX(56deg)_rotateZ(-36deg)] sm:h-[150px] sm:w-[214px]"
        >
          {/* Base Architectural Plinth (Slate-Blue Frame + Light Concrete Floor) */}
          <div className="absolute inset-0 rounded-[3px] border-[5px] border-[#334155] bg-[#e2e8f0] bg-[linear-gradient(rgba(100,116,139,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(100,116,139,0.16)_1px,transparent_1px)] bg-[size:16px_16px] [transform-style:preserve-3d]">
            {/* Plinth 3D Extruded Sides (going DOWN into -Z) */}
            <div
              aria-hidden
              className="absolute -inset-x-[5px] -bottom-[15px] h-[10px] origin-top bg-gradient-to-b from-[#475569] to-[#1e293b] [transform:rotateX(-90deg)]"
            />
            <div
              aria-hidden
              className="absolute -inset-y-[5px] -right-[15px] w-[10px] origin-left bg-gradient-to-l from-[#334155] to-[#0f172a] [transform:rotateY(90deg)]"
            />

            {/* GROUND STORY (Z = 0 to Z = 42px) */}
            <div
              ref={groundStoryRef}
              className="absolute inset-0 [transform-style:preserve-3d]"
            >
              {/* Front Landscaped Garden Strip with Stepping Stones */}
              <div className="absolute inset-x-1 bottom-1 flex h-5 items-center justify-between rounded-[2px] bg-[#4a3525] px-2.5 [transform:translateZ(1px)]">
                <span className="size-2.5 rounded-full bg-emerald-500 shadow-xs" />
                <span className="h-2 w-3.5 rounded-[1px] bg-slate-200" />
                <span className="size-3 rounded-full bg-emerald-600 shadow-xs" />
                <span className="h-2 w-3.5 rounded-[1px] bg-slate-200" />
                <span className="size-2.5 rounded-full bg-emerald-500 shadow-xs" />
                <span className="size-3 rounded-full bg-emerald-700 shadow-xs" />
              </div>

              {/* Back Exterior Wall (North) — Full 2-Story Height (78px) standing UP (+Z) */}
              <div
                aria-hidden
                className="absolute left-0 right-0 top-0 h-[78px] origin-top border border-slate-300 bg-gradient-to-b from-white to-[#e2e8f0] [transform:rotateX(90deg)] [transform-style:preserve-3d]"
              >
                {/* Top Wall Cap */}
                <div className="absolute inset-x-0 -bottom-[6px] h-[6px] origin-top bg-white [transform:rotateX(-90deg)]" />
                {/* Ground-floor & Upper-floor Architectural Windows */}
                <div className="mx-3 mt-2.5 grid h-6 grid-cols-3 gap-3">
                  <div className="rounded-[1px] border-2 border-slate-600 bg-amber-200/80" />
                  <div className="rounded-[1px] border-2 border-slate-600 bg-sky-200/80" />
                  <div className="rounded-[1px] border-2 border-slate-600 bg-amber-200/80" />
                </div>
                <div className="mx-4 mt-4 grid h-6 grid-cols-2 gap-6">
                  <div className="rounded-[1px] border-2 border-slate-500 bg-sky-100/85" />
                  <div className="rounded-[1px] border-2 border-slate-500 bg-amber-100/85" />
                </div>
              </div>

              {/* Left Exterior Wall (West) — Slate-Blue + Warm Lit Living Room Window (42px) */}
              <div
                aria-hidden
                className="absolute bottom-6 left-0 top-0 w-[42px] origin-left border border-slate-600 bg-[#475569] p-1.5 [transform:rotateY(-90deg)] [transform-style:preserve-3d]"
              >
                <div className="h-full w-full rounded-[2px] border-2 border-slate-800 bg-gradient-to-tr from-amber-300/90 via-amber-100/85 to-sky-200/65" />
              </div>

              {/* Ground Floor Dining Table + Orange Chairs + Lounge Sofa */}
              <div
                aria-hidden
                className="absolute bottom-8 left-[36%] h-6 w-10 rounded-[2px] border border-white bg-slate-300 shadow-md [transform:translateZ(7px)]"
              />
              <span
                aria-hidden
                className="absolute bottom-9 left-[31%] size-2.5 rounded-[1px] bg-orange-500 [transform:translateZ(6px)]"
              />
              <span
                aria-hidden
                className="absolute bottom-9 left-[49%] size-2.5 rounded-[1px] bg-orange-500 [transform:translateZ(6px)]"
              />
              <div
                aria-hidden
                className="absolute bottom-8 right-3 h-6 w-10 rounded-[2px] border border-orange-300 bg-orange-500 shadow-md [transform:translateZ(6px)]"
              />
              {/* Warm Interior Floor Lamp Glow */}
              <div
                aria-hidden
                className="absolute bottom-15 left-[54%] size-3.5 rounded-full bg-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.95)] [transform:translateZ(12px)]"
              />
            </div>

            {/* UPPER STORY STATIC Z-ANCHOR (Exact Z = 42px) */}
            <div className="absolute inset-x-0 bottom-6 top-0 [transform:translateZ(42px)] [transform-style:preserve-3d]">
              <div
                ref={upperStoryRef}
                className="relative h-full w-full [transform-style:preserve-3d]"
              >
                {/* Upper Floor Slab */}
                <div className="absolute inset-0 rounded-[2px] border-[3px] border-[#475569] bg-[#f8fafc] shadow-[0_12px_22px_rgba(15,23,42,0.45)] [transform-style:preserve-3d]">
                  {/* Center Terrace Wood-Tone Deck */}
                  <div className="absolute bottom-1 left-[34%] right-[34%] top-1 rounded-[1px] bg-[#ead8c0]" />

                  {/* Upper Story Cutaway Partition Walls (34px high) */}
                  <div className="absolute bottom-1 left-[34%] top-0 w-[34px] origin-left border border-slate-300 bg-white [transform:rotateY(-90deg)]" />
                  <div className="absolute bottom-1 left-[66%] top-0 w-[34px] origin-left border border-slate-300 bg-white [transform:rotateY(-90deg)]" />

                  {/* Upper Left Exterior Slate Wall (34px high) */}
                  <div className="absolute bottom-0 left-0 top-0 w-[34px] origin-left border border-slate-600 bg-[#475569] [transform:rotateY(-90deg)]" />

                  {/* Upper Right Exterior Slate Wall with Window (34px high) */}
                  <div className="absolute bottom-0 right-0 top-0 w-[34px] origin-right border border-slate-600 bg-[#475569] p-1 [transform:rotateY(90deg)]">
                    <div className="h-full w-full border border-slate-800 bg-sky-200/75" />
                  </div>

                  {/* Master Bedroom White Bed (Left) */}
                  <div className="absolute left-3 top-3 h-9 w-11 rounded-[2px] border border-slate-300 bg-white shadow-sm [transform:translateZ(5px)]">
                    <div className="h-3 w-full bg-slate-200" />
                  </div>

                  {/* Second Bedroom Orange Bed (Right) */}
                  <div className="absolute right-3 top-3 h-9 w-10 rounded-[2px] border border-orange-300 bg-orange-500 shadow-sm [transform:translateZ(5px)]">
                    <div className="h-3 w-full bg-orange-300" />
                  </div>

                  {/* Upper Front Glass Balcony Railing */}
                  <div className="absolute inset-x-1 bottom-0 h-[13px] origin-bottom border-t-2 border-sky-200 bg-sky-300/35 [transform:rotateX(-90deg)]" />

                  {/* Right Terrace Pergola Roof Beams (Z = 34px above 2F deck) */}
                  <div className="absolute right-1 top-1 grid h-14 w-[33%] grid-cols-4 gap-1 border border-slate-500 p-0.5 [transform:translateZ(34px)]">
                    <span className="h-full w-full bg-slate-600" />
                    <span className="h-full w-full bg-slate-600" />
                    <span className="h-full w-full bg-slate-600" />
                    <span className="h-full w-full bg-slate-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Layered Floating Architectural Blueprint Callouts */}
      <div
        ref={parallaxHudRef}
        aria-hidden
        className="pointer-events-none absolute inset-0"
      >
        <span
          data-arch-float
          className="absolute left-3 top-3 rounded-md border border-sky-300/40 bg-slate-900/75 px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider text-sky-300 shadow-sm backdrop-blur-xs"
        >
          CAD · FLOOR PLAN
        </span>
        <span
          data-arch-float
          className="absolute right-3 top-3 rounded-md border border-amber-300/40 bg-slate-900/75 px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider text-amber-300 shadow-sm backdrop-blur-xs"
        >
          2F · CUTAWAY
        </span>
        <span className="absolute bottom-2.5 left-3 rounded-full border border-white/25 bg-slate-900/70 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white/90 backdrop-blur-sm">
          ARCH · PLANNING
        </span>
      </div>
    </div>
  );
}
