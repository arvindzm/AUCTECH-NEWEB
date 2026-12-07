"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

const BOOK_PALETTE = [
  "#f97316",
  "#0ea5e9",
  "#ef4444",
  "#14b8a6",
  "#eab308",
  "#334155",
  "#fb7185",
  "#0284c7",
];

/** Horizontal bookshelf bay (used on Back-Right wall where local +Y = down toward floor). */
function BackWallShelfBay({ seed }: { seed: number }) {
  return (
    <div className="flex h-full flex-col-reverse justify-between rounded-[2px] border border-slate-300 bg-[#cbd5e1] p-[3px] shadow-inner">
      {[0, 1, 2, 3].map((row) => (
        <div
          key={row}
          className="flex h-[21%] items-start gap-[1.5px] border-t-[2px] border-white bg-slate-200/80 px-[2px]"
        >
          {Array.from({ length: 10 }).map((_, b) => {
            const bg = BOOK_PALETTE[(seed + row * 3 + b) % BOOK_PALETTE.length];
            const hPct = 64 + ((seed + row + b * 2) % 3) * 14;
            const wPx = (b + row) % 4 === 0 ? "4px" : "3px";
            return (
              <span
                key={b}
                style={{ height: `${hPct}%`, width: wPx, backgroundColor: bg }}
                className="rounded-b-[1px] shadow-[inset_-1px_0_0_rgba(0,0,0,0.18)]"
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

/**
 * Vertical-rotated bookshelf bay for the Left wall:
 * Because the left wall rotates -90deg around Y, local +X points UP (+Z in world),
 * so shelves are stacked along local X (right-to-left or left-to-right) and books extend along +X.
 */
function LeftWallShelfBay({ seed }: { seed: number }) {
  return (
    <div className="flex h-full flex-row justify-between rounded-[2px] border border-slate-300 bg-[#cbd5e1] p-[3px] shadow-inner">
      {[0, 1, 2, 3].map((row) => (
        <div
          key={row}
          className="flex w-[21%] flex-col items-start gap-[1.5px] border-l-[2px] border-white bg-slate-200/80 py-[2px]"
        >
          {Array.from({ length: 10 }).map((_, b) => {
            const bg = BOOK_PALETTE[(seed + row * 3 + b) % BOOK_PALETTE.length];
            const wPct = 64 + ((seed + row + b * 2) % 3) * 14;
            const hPx = (b + row) % 4 === 0 ? "4px" : "3px";
            return (
              <span
                key={b}
                style={{ width: `${wPct}%`, height: hPx, backgroundColor: bg }}
                className="rounded-r-[1px] shadow-[inset_0_-1px_0_rgba(0,0,0,0.18)]"
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

function RoundTable({
  className,
  propType,
}: {
  className: string;
  propType: "book" | "plant";
}) {
  return (
    <div
      aria-hidden
      className={`absolute h-[38px] w-[38px] [transform-style:preserve-3d] ${className}`}
    >
      {/* Floor shadow */}
      <div className="absolute inset-0.5 rounded-full bg-slate-900/20 blur-[3px] [transform:translateZ(1px)]" />
      {/* Table central column */}
      <div className="absolute inset-0 m-auto h-3 w-3 rounded-full bg-slate-300 [transform:translateZ(6px)]" />
      <div className="absolute inset-0 m-auto h-3 w-3 rounded-full bg-slate-200 [transform:translateZ(11px)]" />
      {/* White Tabletop */}
      <div className="absolute inset-0 rounded-full border border-white bg-gradient-to-br from-white to-[#e2e8f0] shadow-[0_6px_12px_rgba(15,23,42,0.24)] [transform:translateZ(16px)]">
        {propType === "book" ? (
          <span className="absolute inset-0 m-auto h-3 w-3.5 rounded-[1px] border border-slate-200 bg-white shadow-xs" />
        ) : (
          <span className="absolute inset-0 m-auto size-3 rounded-full bg-emerald-600 shadow-xs ring-2 ring-white" />
        )}
      </div>
    </div>
  );
}

function AccentChair({
  className,
  rotZ,
}: {
  className: string;
  rotZ: number;
}) {
  return (
    <div
      aria-hidden
      style={{ transform: `translateZ(9px) rotateZ(${rotZ}deg)` }}
      className={`absolute h-[16px] w-[16px] [transform-style:preserve-3d] ${className}`}
    >
      {/* Floor shadow */}
      <div className="absolute inset-0 rounded-[2px] bg-slate-900/20 blur-[2px] [transform:translateZ(-8px)]" />
      {/* 4 Amber legs */}
      <span className="absolute left-0 top-0 h-1 w-1 bg-amber-600 [transform:translateZ(-4px)]" />
      <span className="absolute right-0 top-0 h-1 w-1 bg-amber-600 [transform:translateZ(-4px)]" />
      <span className="absolute bottom-0 left-0 h-1 w-1 bg-amber-600 [transform:translateZ(-4px)]" />
      <span className="absolute bottom-0 right-0 h-1 w-1 bg-amber-600 [transform:translateZ(-4px)]" />
      {/* White seat */}
      <div className="absolute inset-0 rounded-[2px] border border-amber-500 bg-white shadow-sm" />
      {/* Amber backrest standing UP (+Z) via rotateX(90deg) */}
      <div className="absolute inset-x-0 top-0 h-[13px] origin-top rounded-t-[2px] border border-amber-600 bg-gradient-to-b from-amber-500 to-amber-400 [transform:rotateX(90deg)]" />
    </div>
  );
}

function TopiaryTree({ className }: { className: string }) {
  return (
    <div
      aria-hidden
      className={`absolute h-[15px] w-[15px] [transform-style:preserve-3d] ${className}`}
    >
      <div className="absolute inset-0 rounded-full bg-slate-900/25 blur-[2px] [transform:translateZ(1px)]" />
      {/* White Planter Pot */}
      <div className="absolute inset-0 rounded-full border border-slate-200 bg-gradient-to-br from-white to-slate-300 shadow-sm [transform:translateZ(5px)]" />
      <div className="absolute inset-0.5 rounded-full border border-slate-100 bg-white [transform:translateZ(9px)]" />
      {/* Stem */}
      <div className="absolute inset-0 m-auto h-1.5 w-1.5 rounded-full bg-amber-800 [transform:translateZ(16px)]" />
      {/* Green Topiary Sphere */}
      <div className="absolute -inset-1.5 rounded-full bg-[radial-gradient(circle_at_35%_35%,#86efac,#15803d)] shadow-[0_6px_12px_rgba(15,23,42,0.32)] [transform:translateZ(28px)]" />
    </div>
  );
}

/**
 * Pure CSS 3D + GSAP isometric architectural cutaway room diorama for the
 * "3D Walkthroughs" service card, built with geometrically accurate CSS 3D
 * walls standing upward (+Z) from the tiled plinth.
 */
export function WalkthroughCard3DVisual() {
  const stageRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const pointerTiltRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const camera = cameraRef.current;
    const pointerTilt = pointerTiltRef.current;
    if (!stage || !camera || !pointerTilt) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        motionOk: "(prefers-reduced-motion: no-preference)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { reduceMotion } = context.conditions ?? {};
        if (reduceMotion) return;

        // Smooth entrance
        gsap.from(pointerTilt, {
          opacity: 0,
          y: 18,
          scale: 0.88,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "opacity,y",
        });

        // Cinematic camera orbit & zoom-in/zoom-out
        gsap.fromTo(
          camera,
          { rotateX: 54, rotateZ: -50, scale: 0.94 },
          {
            rotateX: 59,
            rotateZ: -40,
            scale: 1.03,
            duration: 5.2,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          }
        );

        // Mouse/pointer-driven 3D camera rotation + zoom
        const rxTo = gsap.quickTo(pointerTilt, "rotateX", { duration: 0.45, ease: "power2.out" });
        const ryTo = gsap.quickTo(pointerTilt, "rotateY", { duration: 0.45, ease: "power2.out" });
        const scaleTo = gsap.quickTo(pointerTilt, "scale", { duration: 0.45, ease: "power2.out" });

        const onPointerMove = (e: PointerEvent) => {
          const rect = stage.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          ryTo(nx * 16);
          rxTo(-ny * 12);
          scaleTo(1.06);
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
      aria-label="3D Architectural Walkthrough Scene"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_45%_35%,#9cb8c4_0%,#7292a1_55%,#537180_100%)] [perspective:1100px]"
    >
      {/* Soft Studio Floor Shadow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 m-auto h-36 w-52 translate-y-10 rounded-full bg-slate-950/35 blur-2xl"
      />

      {/* Pointer Interactive Camera Wrapper */}
      <div
        ref={pointerTiltRef}
        className="relative flex h-full w-full items-center justify-center [transform-style:preserve-3d]"
      >
        {/* Isometric 3D Room Diorama */}
        <div
          ref={cameraRef}
          className="relative h-[156px] w-[156px] translate-y-6 will-change-transform [transform-style:preserve-3d] [transform:rotateX(56deg)_rotateZ(-45deg)] sm:h-[172px] sm:w-[172px]"
        >
          {/* Base Tiled Plinth with Raised White Border */}
          <div className="absolute inset-0 rounded-[3px] border-[6px] border-white bg-[#eceff2] bg-[linear-gradient(rgba(148,163,184,0.32)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.32)_1px,transparent_1px)] bg-[size:22px_22px] [transform-style:preserve-3d]">
            {/* Plinth 3D Extruded Bottom/Front & Right Sides (going DOWN into -Z) */}
            <div
              aria-hidden
              className="absolute -inset-x-[6px] -bottom-[17px] h-[11px] origin-top bg-gradient-to-b from-[#f1f5f9] to-[#cbd5e1] [transform:rotateX(-90deg)]"
            />
            <div
              aria-hidden
              className="absolute -inset-y-[6px] -right-[17px] w-[11px] origin-left bg-gradient-to-l from-[#cbd5e1] to-[#94a3b8] [transform:rotateY(90deg)]"
            />

            {/* Back-Right Wall standing UP (+Z) via rotateX(90deg) */}
            <div
              aria-hidden
              className="absolute -top-[6px] left-[8px] right-0 grid h-[76px] origin-top grid-cols-2 gap-1.5 border border-white bg-white p-1.5 shadow-sm [transform:rotateX(90deg)] [transform-style:preserve-3d]"
            >
              {/* Wall Top Cap */}
              <div className="absolute inset-x-0 -bottom-[8px] h-[8px] origin-top bg-white [transform:rotateX(-90deg)]" />
              <BackWallShelfBay seed={1} />
              <BackWallShelfBay seed={4} />
            </div>

            {/* Back-Left Wall standing UP (+Z) via rotateY(-90deg) */}
            <div
              aria-hidden
              className="absolute -left-[6px] bottom-0 top-[8px] grid w-[76px] origin-left grid-rows-2 gap-1.5 border border-white bg-white p-1.5 shadow-sm [transform:rotateY(-90deg)] [transform-style:preserve-3d]"
            >
              {/* Wall Top Cap */}
              <div className="absolute inset-y-0 -right-[8px] w-[8px] origin-left bg-white [transform:rotateY(90deg)]" />
              <LeftWallShelfBay seed={2} />
              <LeftWallShelfBay seed={5} />
            </div>

            {/* Back Corner Pillar */}
            <div
              aria-hidden
              className="absolute -left-[6px] -top-[6px] h-[16px] w-[16px] bg-white shadow-md [transform:translateZ(78px)]"
            />

            {/* 2 Round White Tables + Warm Amber Chairs */}
            <RoundTable className="left-[31%] top-[27%]" propType="book" />
            <AccentChair className="left-[17%] top-[33%]" rotZ={-90} />
            <AccentChair className="left-[39%] top-[13%]" rotZ={0} />

            <RoundTable className="left-[53%] top-[52%]" propType="plant" />
            <AccentChair className="left-[39%] top-[58%]" rotZ={-90} />
            <AccentChair className="left-[61%] top-[38%]" rotZ={0} />
            <AccentChair className="left-[61%] top-[76%]" rotZ={180} />

            {/* 3 Corner Potted Topiary Trees */}
            <TopiaryTree className="bottom-1.5 left-1.5" />
            <TopiaryTree className="right-6 top-1.5" />
            <TopiaryTree className="right-1.5 top-6" />
          </div>
        </div>
      </div>

      {/* Subtle Architectural HUD Tag */}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-2.5 left-3 rounded-full border border-white/60 bg-white/80 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-slate-800 shadow-xs backdrop-blur-sm"
      >
        3D · WALKTHROUGH
      </span>
    </div>
  );
}
