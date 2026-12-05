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
 * Renders 11 white service-topic boxes across the full width of the Services Hero
 * section, resting flush along the bottom border with varied organic angles.
 */
export function ServicesHeroRainBoxes() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 w-full px-3 sm:px-6 lg:px-8"
      aria-label="Our 11 Core Services"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-wrap-reverse items-end justify-center gap-x-2 gap-y-0.5 sm:gap-x-3 sm:gap-y-1">
        {services.map((service, index) => {
          const meta = SERVICE_BADGE_META[service.key];
          const Icon = meta?.Icon ?? Sparkles;
          const restClass = meta?.restClass ?? "";

          return (
            <div
              key={service.key}
              data-rain-box
              data-rain-index={index}
              title={service.name}
              aria-label={service.name}
              className={`pointer-events-auto inline-flex shrink-0 items-center gap-1.5 rounded-t-xl rounded-b-lg border border-white/85 bg-white px-2.5 py-1.5 text-ink shadow-[0_6px_20px_-4px_rgba(21,0,36,0.45)] transition-colors duration-200 hover:border-[#E6007A]/60 hover:bg-brand-50 sm:gap-2 sm:px-3.5 sm:py-2 ${restClass}`}
            >
              <Icon aria-hidden className="size-3 shrink-0 text-[#E6007A] sm:size-3.5" />
              <span className="whitespace-nowrap text-[11px] font-bold leading-none tracking-tight text-ink sm:text-xs">
                {service.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
