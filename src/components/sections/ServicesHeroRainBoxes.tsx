import Link from "next/link";
import {
  Award,
  Box,
  Building2,
  Calendar,
  Code2,
  Compass,
  Film,
  Globe,
  Megaphone,
  Palette,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { services } from "@/lib/content";

const SERVICE_BADGE_META: Record<
  string,
  { Icon: LucideIcon; restClass: string }
> = {
  "digital-marketing": { Icon: Megaphone, restClass: "-rotate-6 translate-y-[2px]" },
  "web-development": { Icon: Globe, restClass: "rotate-3 translate-y-[1px]" },
  "3d-walkthrough": { Icon: Box, restClass: "rotate-6 translate-y-[3px]" },
  "architectural-walkthrough": { Icon: Compass, restClass: "-rotate-3 translate-y-[1px]" },
  "interior-exterior": { Icon: Building2, restClass: "rotate-2 translate-y-[2px]" },
  "graphic-design": { Icon: Palette, restClass: "-rotate-6 translate-y-[3px]" },
  "motion-graphics": { Icon: Sparkles, restClass: "rotate-3 translate-y-[1px]" },
  branding: { Icon: Award, restClass: "-rotate-2 translate-y-[2px]" },
  "video-editing": { Icon: Film, restClass: "rotate-6 translate-y-[3px]" },
  "software-development": { Icon: Code2, restClass: "-rotate-3 translate-y-[1px]" },
  "event-management": { Icon: Calendar, restClass: "rotate-2 translate-y-[2px]" },
};

/**
 * Renders 11 clickable 3D white service-topic blocks across the full width of the
 * Services Hero section, resting flush along the bottom border. GSAP animates the
 * outer Link (`[data-rain-box]`) while the inner wrapper renders the 3D faces.
 */
export function ServicesHeroRainBoxes() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 w-full px-3 sm:px-6 lg:px-8"
      aria-label="Our 11 Core Services"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-wrap-reverse items-end justify-center gap-x-3 gap-y-2 sm:gap-x-4 sm:gap-y-2.5">
        {services.map((service, index) => {
          const meta = SERVICE_BADGE_META[service.key];
          const Icon = meta?.Icon ?? Sparkles;
          const restClass = meta?.restClass ?? "";

          return (
            <Link
              key={service.key}
              href={service.href}
              data-rain-box
              data-rain-index={index}
              title={service.name}
              aria-label={service.name}
              className={`group pointer-events-auto relative inline-flex shrink-0 select-none rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6007A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#280146] ${restClass}`}
            >
              <span className="relative inline-block transition-transform duration-200 group-hover:-translate-y-0.5 group-active:translate-y-0">
                {/* 3D Top Face */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-[5px] left-0 right-0 h-[5px] origin-bottom-left -skew-x-[45deg] rounded-t-[2px] border-t border-l border-white/80 bg-gradient-to-r from-[#f3ecf9] to-[#e4d6f0] transition-colors duration-200 group-hover:from-[#fce7f3] group-hover:to-[#fbcfe8]"
                />
                {/* 3D Right Side Face */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-0 -right-[5px] bottom-0 w-[5px] origin-top-left -skew-y-[45deg] rounded-r-[2px] border-r border-b border-white/30 bg-gradient-to-b from-[#d8c4eb] to-[#b597d3] transition-colors duration-200 group-hover:from-[#f472b6] group-hover:to-[#d80268]"
                />
                {/* 3D Front Face */}
                <span className="relative z-10 inline-flex items-center gap-1.5 rounded-[5px] border border-white/95 bg-white px-2.5 py-1.5 text-ink shadow-[0_8px_18px_-4px_rgba(21,0,36,0.55)] transition-colors duration-200 group-hover:border-[#E6007A]/60 group-hover:bg-brand-50 sm:gap-2 sm:px-3.5 sm:py-2">
                  <Icon aria-hidden className="size-3 shrink-0 text-[#E6007A] sm:size-3.5" />
                  <span className="whitespace-nowrap text-[11px] font-bold leading-none tracking-tight text-ink sm:text-xs">
                    {service.name}
                  </span>
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
