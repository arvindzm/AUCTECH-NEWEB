import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AccentText, Eyebrow } from "@/components/ui/SectionHeading";

export interface Crumb { label: string; href?: string }

export function PageHero({ eyebrow, title, accent, sub, crumbs, aside, children }: {
  eyebrow?: string; title: string; accent?: string; sub?: string; crumbs: Crumb[]; aside?: React.ReactNode; children?: React.ReactNode;
}) {
  return (
    <section
      className={
        aside
          ? "relative overflow-hidden hero-mesh pb-8 pt-24 text-white sm:pb-12 sm:pt-32"
          : "relative overflow-hidden hero-mesh pb-16 pt-36 text-white sm:pb-20 sm:pt-44"
      }
    >
      <div aria-hidden className="absolute inset-0 grid-lines" />
      <div aria-hidden className="absolute -right-24 top-24 hidden h-72 w-[38rem] rotate-[-28deg] rounded-[3rem] border border-white/15 lg:block" />
      <div className="container-x relative">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/70">
            {crumbs.map((c, i) => (
              <li key={i} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight aria-hidden className="size-3.5" />}
                {c.href ? <Link className="hover:text-white" href={c.href}>{c.label}</Link> : <span aria-current="page" className="font-semibold text-white">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <div className={aside ? "mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:mt-4 sm:gap-8 lg:grid-cols-[1fr_auto] lg:gap-12" : "mt-6 max-w-3xl"}>
          <div className={aside ? "min-w-0 max-w-3xl" : undefined}>
            {eyebrow && <Eyebrow tone="light">{eyebrow}</Eyebrow>}
            <h1 className={aside
              ? "mt-2 text-2xl font-extrabold leading-[1.08] !text-white sm:mt-3 sm:text-5xl lg:text-6xl"
              : "mt-4 text-4xl font-extrabold leading-[1.08] !text-white sm:text-5xl lg:text-6xl"}
            >
              <AccentText text={title} accent={accent} light />
            </h1>
            {sub && (
              <p className={aside
                ? "mt-2 max-w-2xl text-xs leading-relaxed text-white/80 sm:mt-4 sm:text-base lg:text-lg"
                : "mt-5 max-w-2xl text-lg leading-relaxed text-white/80"}
              >
                {sub}
              </p>
            )}
            {children}
          </div>
          {aside && <div className="flex justify-end">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
