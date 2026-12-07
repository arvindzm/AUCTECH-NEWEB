"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { assetPath } from "@/lib/site";

/**
 * Animated 3D visual built from the uploaded Digital Marketing illustration
 * (`digital-marketing-animated.png`) for the Digital Marketing card on `/service`.
 * Preserves the full illustration while adding continuous 3D levitation, sway,
 * synced shadow, ambient aura, light motes, sheen sweep, and hover 3D tilt.
 */
export function DigitalMarketingAnimatedVisual({ alt }: { alt: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const subjectRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const subject = subjectRef.current;
    const tilt = tiltRef.current;
    if (!stage || !subject || !tilt) return;

    const motes = Array.from(stage.querySelectorAll<HTMLElement>("[data-dm-mote]"));
    const mm = gsap.matchMedia();

    mm.add(
      {
        motionOk: "(prefers-reduced-motion: no-preference)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { reduceMotion } = context.conditions ?? {};
        if (reduceMotion) return;

        // Smooth symmetric 3D levitation + subtle breathing scale centered in the frame
        gsap.fromTo(
          subject,
          { y: 4, scale: 0.99 },
          {
            y: -4,
            scale: 1.02,
            duration: 2.8,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          }
        );

        // Symmetric 3D spatial sway around the center
        gsap.fromTo(
          subject,
          { rotateY: -4.5, rotateX: -2 },
          {
            rotateY: 4.5,
            rotateX: 2,
            duration: 3.6,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            transformPerspective: 900,
            transformOrigin: "50% 50%",
          }
        );

        // Ground shadow pulses inversely with levitation height
        if (shadowRef.current) {
          gsap.to(shadowRef.current, {
            scaleX: 0.86,
            opacity: 0.35,
            duration: 2.8,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
        }

        // Ambient radial aura breathing
        if (auraRef.current) {
          gsap.to(auraRef.current, {
            scale: 1.14,
            opacity: 0.78,
            duration: 3.2,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
        }

        // Slow halo ring rotation behind the subject
        if (ringRef.current) {
          gsap.to(ringRef.current, {
            rotation: 360,
            duration: 26,
            ease: "none",
            repeat: -1,
          });
        }

        // Subtle diagonal light sheen sweep across the stage
        if (sheenRef.current) {
          gsap.fromTo(
            sheenRef.current,
            { xPercent: -140, opacity: 0 },
            {
              xPercent: 180,
              opacity: 0.35,
              duration: 2.4,
              ease: "power2.inOut",
              repeat: -1,
              repeatDelay: 3.2,
            }
          );
        }

        // Floating ambient light motes
        motes.forEach((mote, i) => {
          gsap.to(mote, {
            y: -16 - (i % 3) * 6,
            x: (i % 2 === 0 ? 1 : -1) * (5 + (i % 2) * 4),
            opacity: 0.85,
            duration: 2.4 + i * 0.45,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay: i * 0.35,
          });
        });

        // Interactive pointer-driven 3D tilt on hover
        const rxTo = gsap.quickTo(tilt, "rotateX", { duration: 0.45, ease: "power2.out" });
        const ryTo = gsap.quickTo(tilt, "rotateY", { duration: 0.45, ease: "power2.out" });
        const scaleTo = gsap.quickTo(tilt, "scale", { duration: 0.45, ease: "power2.out" });

        const onPointerMove = (e: PointerEvent) => {
          const rect = stage.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          ryTo(nx * 14);
          rxTo(-ny * 10);
          scaleTo(1.045);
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
      className="relative h-full w-full overflow-hidden bg-gradient-to-br from-white via-[#faf7fd] to-[#f2eafb] [perspective:900px]"
    >
      {/* Subtle light studio aura (centered with inset-0 m-auto so GSAP scale stays centered) */}
      <div
        ref={auraRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 m-auto h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(230,0,122,0.16)_0%,rgba(14,165,233,0.12)_48%,transparent_72%)] opacity-70 blur-xl"
      />

      {/* Slowly rotating halo ring */}
      <div
        ref={ringRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 m-auto h-44 w-44 rounded-full border border-dashed border-brand-400/20"
      />

      {/* Ambient floating accent motes */}
      <span
        data-dm-mote
        aria-hidden
        className="pointer-events-none absolute left-[18%] top-[24%] size-2 rounded-full bg-[#E6007A]/45 opacity-45 blur-[0.5px]"
      />
      <span
        data-dm-mote
        aria-hidden
        className="pointer-events-none absolute right-[18%] top-[22%] size-2.5 rounded-full bg-sky-400/45 opacity-40 blur-[0.5px]"
      />
      <span
        data-dm-mote
        aria-hidden
        className="pointer-events-none absolute left-[24%] bottom-[22%] size-2 rounded-full bg-amber-400/50 opacity-40"
      />
      <span
        data-dm-mote
        aria-hidden
        className="pointer-events-none absolute right-[20%] bottom-[26%] size-2 rounded-full bg-emerald-400/45 opacity-45"
      />

      {/* Synced floor shadow */}
      <div
        ref={shadowRef}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-2 mx-auto h-3 w-36 rounded-full bg-brand-900/20 opacity-50 blur-md"
      />

      {/* Interactive 3D tilt wrapper */}
      <div
        ref={tiltRef}
        className="relative z-10 flex h-full w-full items-center justify-center [transform-style:preserve-3d]"
      >
        {/* Levitating & swaying illustration */}
        <div
          ref={subjectRef}
          className="relative h-[90%] w-[90%] will-change-transform [transform-style:preserve-3d]"
        >
          <Image
            src={assetPath("img/digital-marketing-animated.png")}
            alt={alt}
            fill
            sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw"
            className="object-contain object-center mix-blend-multiply"
            priority
          />
        </div>
      </div>

      {/* Diagonal light sheen sweep */}
      <div
        ref={sheenRef}
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent opacity-0"
      />
    </div>
  );
}
