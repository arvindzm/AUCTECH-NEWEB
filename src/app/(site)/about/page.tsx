import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { StatsBand } from "@/components/sections/Blocks";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import CourseDesignCard, { type CourseDesignCardData } from "@/components/ui/course-design-cards";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/site/JsonLd";
import { corePages } from "@/content/core-pages";
import { getCoreMeta, services } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { company } from "@/lib/site";

export const metadata: Metadata = buildMetadata({ path: "/about", source: getCoreMeta("about") });
const c = corePages.about;

const CAPABILITY_CARD_META = [
  { colorClass: "green" as const, date: "01 · Strategy", progress: "98%", initials1: "DM", initials2: "AD", cta: "Digital Ads", href: "/best-digital-marketing-agency-in-lucknow" },
  { colorClass: "orange" as const, date: "02 · Spatial 3D", progress: "99%", initials1: "3D", initials2: "VR", cta: "3D Tours", href: "/3d-walkthrough-in-lucknow" },
  { colorClass: "red" as const, date: "03 · Branding", progress: "95%", initials1: "UI", initials2: "GD", cta: "Branding", href: "/best-graphic-designing-company-in-lucknow" },
  { colorClass: "blue" as const, date: "04 · Engineering", progress: "96%", initials1: "FS", initials2: "IT", cta: "Web & App", href: "/best-web-development-company-in-lucknow" },
  { colorClass: "green" as const, date: "05 · Production", progress: "92%", initials1: "4K", initials2: "FX", cta: "Video Reel", href: "/best-video-editing-in-lucknow" },
  { colorClass: "orange" as const, date: "06 · Partnership", progress: "99%", initials1: "24", initials2: "CX", cta: "Get Quote", href: "/contact" },
];

const capabilityCards: CourseDesignCardData[] = c.capabilities.items.map((item, idx) => {
  const m = CAPABILITY_CARD_META[idx % CAPABILITY_CARD_META.length];
  return {
    id: idx + 1,
    colorClass: m.colorClass,
    date: m.date,
    title: item.title,
    description: item.text,
    progressPercent: m.progress,
    progressValue: m.progress,
    initials1: m.initials1,
    initials2: m.initials2,
    countdownText: m.cta,
    href: m.href,
  };
});

export default function AboutPage() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", mainEntityOfPage: { "@type": "WebPage", "@id": "https://auctechitsolutions.in/about" },
        name: "About Auctech IT Solutions - Digital Marketing Agency in Lucknow",
        description: "Learn about Auctech IT Solutions, the leading digital marketing, SEO, and 3D walkthrough company based in Lucknow.",
        publisher: { "@type": "Organization", name: "Auctech IT Solutions" } }} />
      <PageHero
        {...c.hero}
        title={c.hero.h1}
        crumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
        aside={<CircularExploreBadge />}
      />
      <section className="py-20 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <Eyebrow>{c.who.label}</Eyebrow>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{c.who.h2}</h2>
            <div className="mt-5 space-y-4 text-[17px] leading-relaxed">{c.who.paras.map((p) => <p key={p}>{p}</p>)}</div>
            <ul className="mt-7 flex flex-wrap gap-3">
              {c.who.bullets.map((b) => <li key={b} className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-800"><Check aria-hidden className="size-4" />{b}</li>)}
            </ul>
          </div>
          <aside className="relative overflow-hidden rounded-[2rem] bg-navy p-8 text-white">
            <div aria-hidden className="absolute inset-0 grid-lines" />
            <div className="relative">
              <p className="text-sm font-bold uppercase tracking-widest text-brand-200">Our Services</p>
              <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {services.map((s) => (
                  <li key={s.key}>
                    <a
                      href={s.href}
                      className="relative block rounded-lg border border-white/15 bg-white/10 px-6 py-2 text-sm font-semibold text-white shadow-md backdrop-blur-sm transform transition-transform duration-300 hover:z-10 hover:scale-125 hover:bg-white/20 hover:shadow-xl"
                    >
                      {s.navLabel}
                    </a>
                  </li>
                ))}
              </ul>
              <ButtonLink href={`tel:${company.phonePrimary.tel}`} variant="gradient" className="mt-6 w-full">Call {company.phonePrimary.display}</ButtonLink>
            </div>
          </aside>
        </div>
      </section>
      <StatsBand stats={c.stats} tone="dark" />
      <section className="py-20 sm:py-24">
        <div className="container-x">
          <SectionHeading
            eyebrow={c.capabilities.label}
            title={c.capabilities.h2}
            accent={c.capabilities.accent}
            desc={c.capabilities.desc}
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {capabilityCards.map((card) => (
              <CourseDesignCard key={card.id} data={card} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function CircularExploreBadge() {
  return (
    <div className="relative flex size-[128px] shrink-0 items-center justify-center sm:size-[200px] lg:-mt-[30px] lg:size-[280px]">
      <svg
        viewBox="0 0 280 280"
        aria-hidden="true"
        className="absolute inset-0 size-full motion-safe:animate-[spin_20s_linear_infinite] will-change-transform"
      >
        <defs>
          <path
            id="about-hero-circle-path"
            d="M 140, 140 m -108, 0 a 108,108 0 1,1 216,0 a 108,108 0 1,1 -216,0"
          />
        </defs>
        <circle cx="140" cy="140" r="130" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
        <circle cx="140" cy="140" r="86" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
        <text fill="#ffffff" fontSize="12.5" fontWeight="700" letterSpacing="1.2">
          <textPath href="#about-hero-circle-path" textLength="648" lengthAdjust="spacing">
            Best Digital Marketing &amp; 3D Walkthrough Company in Lucknow.
          </textPath>
        </text>
      </svg>

      <Link
        href="/service"
        className="group relative z-10 flex size-[66px] flex-col items-center justify-center gap-0.5 rounded-full border border-white/25 bg-cta-gradient p-1.5 text-center text-white shadow-[0_12px_36px_rgba(230,0,122,0.45)] transition-all duration-300 hover:scale-105 hover:shadow-[0_16px_44px_rgba(230,0,122,0.65)] active:scale-95 sm:size-[100px] sm:gap-1 sm:p-3 lg:size-[136px] lg:p-4"
      >
        <ArrowUpRight
          aria-hidden
          className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:size-4 lg:size-5"
        />
        <span className="text-[9px] font-extrabold uppercase tracking-wider leading-tight sm:text-xs lg:text-sm">
          Explore Services
        </span>
      </Link>
    </div>
  );
}
