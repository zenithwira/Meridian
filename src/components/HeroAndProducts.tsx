import React, { useEffect, useRef, useState } from "react";
import { cn } from "../utils/cn";
import {
  BRAND,
  DESKTOP_MORE_LINKS,
  DESKTOP_PRIMARY_LINKS,
  NAV_LINKS,
  PEXELS,
  PRODUCT_CATEGORIES,
  PRODUCT_COLLECTIONS,
  ProductCollectionItem,
  pexelsUrl,
} from "../data/siteData";
import {
  ArrowRight,
  BrandLogo,
  Reveal,
  SmartImage,
  WordHeading,
  useReducedMotion,
  useScrollLock,
  useSite,
} from "./ui";

export function Preloader({ onReveal }: { onReveal: () => void }) {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [closing, setClosing] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (reduced) {
      onReveal();
      setHidden(true);
      return;
    }
    const start = performance.now();
    const duration = 750;
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setProgress(Math.round(100 * (1 - Math.pow(1 - p, 3))));
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else {
        setClosing(true);
        onReveal();
        setTimeout(() => setHidden(true), 800);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reduced, onReveal]);

  if (hidden) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[500] flex flex-col items-center justify-center bg-ink text-bone"
      style={{
        clipPath: closing ? "inset(0 0 100% 0)" : "inset(0 0 0 0)",
        transition: "clip-path 0.8s cubic-bezier(.76,0,.24,1)",
      }}
    >
      <div className="font-display text-5xl tracking-[0.14em] md:text-7xl">
        {BRAND.short}
      </div>
      <div className="mt-8 h-px w-48 overflow-hidden bg-bone/15">
        <div className="h-full bg-brass" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState("top");
  const [moreOpen, setMoreOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useScrollLock(mobileOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((item) => item.href.slice(1));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[90] transition-all duration-500",
          scrolled || mobileOpen
            ? "bg-ink/95 py-3.5 shadow-[0_1px_0_rgba(242,238,230,0.08)] backdrop-blur-md"
            : "bg-transparent py-6"
        )}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex max-w-[1500px] items-center justify-between px-5 md:px-10"
        >
          <BrandLogo className="relative z-[95]" />

          <ul className="hidden items-center gap-5 xl:gap-7 lg:flex">
            {DESKTOP_PRIMARY_LINKS.map((item) => {
              const isActive = activeId === item.href.slice(1);
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "whitespace-nowrap py-2 text-[12px] font-medium tracking-wide transition-colors duration-300 xl:text-[13px]",
                      isActive ? "text-brass" : "text-bone/75 hover:text-bone"
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
            <li className="relative">
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-haspopup="true"
                onClick={() => setMoreOpen((open) => !open)}
                onBlur={(event) => {
                  if (!event.currentTarget.parentElement?.contains(event.relatedTarget as Node | null)) {
                    setMoreOpen(false);
                  }
                }}
                className={cn(
                  "inline-flex items-center gap-1 whitespace-nowrap py-2 text-[12px] font-medium tracking-wide transition-colors duration-300 xl:text-[13px]",
                  DESKTOP_MORE_LINKS.some((item) => activeId === item.href.slice(1))
                    ? "text-brass"
                    : "text-bone/75 hover:text-bone"
                )}
              >
                More <span aria-hidden="true" className={cn("text-[10px] transition-transform", moreOpen && "rotate-180")}>▾</span>
              </button>
              {moreOpen && (
                <div className="absolute right-0 top-full z-[110] mt-3 min-w-56 border border-bone/12 bg-ink py-2 shadow-2xl">
                  {DESKTOP_MORE_LINKS.map((item) => {
                    const isActive = activeId === item.href.slice(1);
                    return (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreOpen(false)}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "block whitespace-nowrap px-5 py-3 text-[13px] transition-colors hover:bg-bone/5 hover:text-bone",
                          isActive ? "text-brass" : "text-bone/75"
                        )}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </div>
              )}
            </li>
          </ul>

          <div className="relative z-[95] flex items-center gap-4">
            <span className="hidden lg:block">
              <a
                href="#quote"
                className="inline-flex items-center border border-brass px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-brass transition-colors duration-300 hover:bg-brass hover:text-ink"
              >
                Request a Quote
              </a>
            </span>

            <button
              ref={toggleBtnRef}
              type="button"
              className="flex h-11 w-11 items-center justify-center lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen((v) => !v)}
            >
              <span className="relative block h-3.5 w-7">
                <span
                  className={cn(
                    "absolute left-0 h-px w-full bg-bone transition-all duration-500",
                    mobileOpen ? "top-1/2 rotate-45" : "top-0"
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 h-px w-full bg-bone transition-all duration-500",
                    mobileOpen ? "top-1/2 -rotate-45" : "bottom-0"
                  )}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!mobileOpen}
        className="fixed inset-0 z-[85] bg-ink lg:hidden"
        style={{
          clipPath: mobileOpen ? "inset(0 0 0 0)" : "inset(0 0 100% 0)",
          transition: "clip-path 0.75s cubic-bezier(.76,0,.24,1), visibility 0.75s",
          visibility: mobileOpen ? "visible" : "hidden",
        }}
      >
        <div className="flex h-full flex-col justify-between overflow-y-auto px-6 pb-10 pt-28">
          <ul className="space-y-2">
            {NAV_LINKS.map((item, idx) => {
              const isActive = activeId === item.href.slice(1);
              return (
                <li key={item.href} className="overflow-hidden">
                  <a
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "block py-2 font-display text-4xl tracking-tight transition-colors sm:text-5xl",
                      isActive ? "text-brass" : "text-bone hover:text-brass"
                    )}
                    style={{
                      transform: mobileOpen ? "none" : "translateY(100%)",
                      opacity: mobileOpen ? 1 : 0,
                      transition: `transform 0.8s var(--ease) ${mobileOpen ? 180 + idx * 55 : 0}ms, opacity 0.6s ${mobileOpen ? 180 + idx * 55 : 0}ms`,
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div
            className="mt-10 space-y-6 border-t border-bone/15 pt-6"
            style={{
              opacity: mobileOpen ? 1 : 0,
              transition: `opacity 0.7s ${mobileOpen ? 550 : 0}ms`,
            }}
          >
            <a
              href="#quote"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center bg-brass py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink"
            >
              Request a Quote
            </a>
            <p className="font-mono text-xs text-bone/55">
              {BRAND.email} · {BRAND.phone}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export function HeroSection({ ready }: { ready: boolean }) {
  const bgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = Math.min(window.scrollY, window.innerHeight * 1.2);
      if (bgRef.current) {
        bgRef.current.style.transform = `translate3d(0, ${y * 0.15}px, 0) scale(1.08)`;
      }
      if (contentRef.current) {
        contentRef.current.style.transform = `translate3d(0, ${y * -0.05}px, 0)`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  const lines = ["ENGINEERED", "FOR THE", "GAME."];

  return (
    <section
      id="top"
      aria-label="Hero"
      className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-ink"
    >
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div
          ref={bgRef}
          className="absolute inset-0 will-change-transform"
          style={{ transform: "scale(1.08)" }}
        >
          <SmartImage
            eager
            src={pexelsUrl(PEXELS.hero, 2000, 1300)}
            alt="Sportswear manufacturing and athletic jersey construction"
            className="opacity-60 [filter:saturate(.82)_contrast(1.08)]"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/35 to-transparent" />
      </div>

      <div
        ref={contentRef}
        className="mx-auto w-full max-w-[1500px] px-5 pb-20 pt-36 md:px-10 md:pb-28"
      >
        <h1
          aria-label="ENGINEERED FOR THE GAME."
          className={cn(
            "font-display text-[clamp(3.8rem,11.5vw,11.2rem)] leading-[0.88] tracking-[-0.025em] text-bone",
            ready && "in"
          )}
        >
          {lines.map((line, idx) => (
            <span key={line} className="block" aria-hidden="true">
              <span className="wm">
                <span
                  style={{ "--d": `${120 + idx * 110}ms` } as React.CSSProperties}
                  className={cn(idx === 2 && "italic text-brass")}
                >
                  {line}
                </span>
              </span>
            </span>
          ))}
        </h1>

        <div className="mt-12 grid gap-10 border-t border-bone/15 pt-10 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 lg:col-span-5 lg:justify-end">
            <a
              href="#products"
              className="group inline-flex w-full items-center justify-center gap-3 bg-brass px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors duration-300 hover:bg-bone sm:w-auto"
            >
              <span>Explore Our Collection</span>
              <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
            </a>
            <a
              href="#quote"
              className="inline-flex w-full items-center justify-center gap-3 border border-bone/40 px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.16em] text-bone transition-colors duration-300 hover:border-brass hover:text-brass sm:w-auto"
            >
              Request a Quote
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutSection() {
  const pillars = [
    {
      title: "Precision Pattern & Grading",
      desc: "Garment blocks engineered per sport — from contoured match jerseys to heavy brushed sideline fleece — graded consistently across XS to XXL.",
    },
    {
      title: "Integrated In-House Decoration",
      desc: "Sublimation printing, 3D crest embroidery, screen printing, and silicone heat-transfers executed under unified colour control.",
    },
    {
      title: "Private-Label & OEM Architecture",
      desc: "Custom woven neck labels, heat-seal care prints, branded hardware, swing tags, and retail or squad-sorted packaging.",
    },
    {
      title: "International B2B Fulfilment",
      desc: "Structured pre-production sampling, inline quality inspection, and export-ready documentation for clubs, wholesalers, and brands.",
    },
  ];

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-ink py-28 text-bone md:py-36"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <WordHeading
              id="about-heading"
              text={"Built for global\n*sportswear programmes.*"}
              className="text-[clamp(2.8rem,7.2vw,6.8rem)] leading-[0.92]"
            />
          </div>
          <Reveal className="lg:col-span-5" delay={120}>
            <p className="text-[16px] leading-relaxed text-bone/75">
We manufacture custom sportswear for clubs, activewear brands, and teamwear distributors — built to your specifications.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="min-h-[260px] aspect-[4/5] overflow-hidden bg-graphite sm:min-h-0 sm:col-span-7">
                <SmartImage
                  src={pexelsUrl(PEXELS.sewingFloor, 900, 1100)}
                  alt="Garment assembly line at Meridian Athletic Works"
                  className="[filter:saturate(.85)_contrast(1.05)]"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:col-span-5 sm:flex sm:flex-col sm:justify-between">
                <div className="aspect-[4/4.5] overflow-hidden bg-graphite">
                  <SmartImage
                    src={pexelsUrl(PEXELS.embroideryMachine, 650, 720)}
                    alt="Multi-head embroidery stitching club crests"
                    className="[filter:saturate(.85)_contrast(1.05)]"
                  />
                </div>
                <div className="min-h-[150px] border border-bone/12 bg-charcoal p-5 sm:min-h-0">
                  <p className="font-display text-2xl leading-tight text-brass">
                    Made to specification.
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-bone/65">
                    Approved fabrics, measurements, and samples guide every production run.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-6">
            {pillars.map((p, idx) => (
              <Reveal
                key={p.title}
                delay={idx * 90}
                className="border-t border-bone/15 pt-6"
              >
                <h3 className="font-display text-2xl leading-snug text-bone md:text-3xl">
                  {p.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-bone/65">
                  {p.desc}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProductCollectionsSection({
  externalCategorySelection,
  externalOpenProductRef,
}: {
  externalCategorySelection?: { category: string; n: number } | null;
  externalOpenProductRef?: { ref: string; n: number } | null;
} = {}) {
  const { openCatalogue, selectCustomizerProduct, prefillQuote } = useSite();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeProduct, setActiveProduct] =
    useState<ProductCollectionItem | null>(null);

  useScrollLock(!!activeProduct);

  useEffect(() => {
    if (!externalCategorySelection) return;
    if (PRODUCT_CATEGORIES.includes(externalCategorySelection.category as any)) {
      setSelectedCategory(externalCategorySelection.category);
    }
  }, [externalCategorySelection]);

  useEffect(() => {
    if (!externalOpenProductRef) return;
    const match = PRODUCT_COLLECTIONS.find(
      (p) => p.ref === externalOpenProductRef.ref
    );
    if (match) {
      // Make sure the matching category filter is applied so the product
      // is visible in the grid behind the modal as well.
      setSelectedCategory(match.category);
      setActiveProduct(match);
    }
  }, [externalOpenProductRef]);

  useEffect(() => {
    if (!activeProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveProduct(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeProduct]);

  const filtered =
    selectedCategory === "All"
      ? PRODUCT_COLLECTIONS
      : PRODUCT_COLLECTIONS.filter((p) => p.category === selectedCategory);

  const handleCustomize = (item: ProductCollectionItem) => {
    setActiveProduct(null);
    selectCustomizerProduct(item.customizerProductId);
    document.getElementById("customise")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  const handleQuote = (item: ProductCollectionItem) => {
    setActiveProduct(null);
    prefillQuote({
      category: item.category,
      reference: item.ref,
      fabric: `${item.fabric} (${item.gsm})`,
      requirements: `${item.name} (${item.ref}) — Customisation: ${item.customization.join(", ")}.`,
    });
    document.getElementById("quote")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  return (
    <section
      id="products"
      aria-labelledby="products-heading"
      className="bg-paper py-28 text-ink md:py-40"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <WordHeading
              id="products-heading"
              text={"Engineered across\n*fourteen categories.*"}
              accentClass="text-brass-deep"
              className="text-[clamp(2.8rem,7.8vw,7.4rem)] leading-[0.92]"
            />
          </div>
          <Reveal className="lg:col-span-4" delay={140}>
            <p className="text-[15px] leading-relaxed text-ink/70">
              Explore match kits, training wear, outerwear, court uniforms, and activewear. Inspect styles, customize, or request a quote.
            </p>
          </Reveal>
        </div>

        <Reveal className="mt-12" delay={180}>
          <div
            role="tablist"
            aria-label="Filter product categories"
            className="no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-ink/15 pb-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "All"}
              onClick={() => setSelectedCategory("All")}
              className={cn(
                "shrink-0 border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors",
                selectedCategory === "All"
                  ? "border-ink bg-ink text-bone"
                  : "border-ink/20 text-ink/70 hover:border-ink/60 hover:text-ink"
              )}
            >
              All Categories ({PRODUCT_COLLECTIONS.length})
            </button>
            {PRODUCT_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "shrink-0 border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors",
                    active
                      ? "border-ink bg-ink text-bone"
                      : "border-ink/20 text-ink/70 hover:border-ink/60 hover:text-ink"
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-7 sm:gap-y-12 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item, idx) => (
            <Reveal
              key={item.id}
              delay={(idx % 4) * 70}
              as="article"
              className="group flex flex-col justify-between border-b border-ink/15 pb-7"
            >
              <div>
                <div className="zoom-img relative aspect-[4/4.8] overflow-hidden bg-sand">
                  <SmartImage
                    src={pexelsUrl(item.img, 700, 840)}
                    alt={`${item.name} product image`}
                    className="[filter:saturate(.88)_contrast(1.04)]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-80" />
                  <span className="absolute left-3 top-3 bg-ink px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-brass">
                    {item.ref}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-3xl leading-tight text-ink">
                  {item.name}
                </h3>
              </div>

              <div className="mt-6 flex flex-col items-stretch gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <button
                  type="button"
                  onClick={() => setActiveProduct(item)}
                  className="group/btn inline-flex w-full items-center justify-center gap-2.5 bg-ink px-4 py-3 font-mono text-[10px] sm:w-auto sm:py-2.5 sm:text-[10.5px] font-medium uppercase tracking-[0.16em] text-bone transition-colors hover:bg-brass-deep"
                >
                  <span>Explore Product</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
                </button>
                <button
                  type="button"
                  onClick={() => handleCustomize(item)}
                  className="w-full border border-ink/25 px-3 py-3 text-center font-mono text-[10px] sm:w-auto sm:py-2.5 uppercase tracking-[0.15em] text-ink/80 transition-colors hover:border-ink hover:text-ink"
                >
                  Customize
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {activeProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-prod-title"
          className="fixed inset-0 z-[220] flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm md:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveProduct(null);
          }}
        >
          <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto bg-paper text-ink shadow-2xl">
            <div className="grid md:grid-cols-12">
              <div className="relative aspect-[4/4.5] bg-sand md:col-span-5 md:aspect-auto">
                <SmartImage
                  eager
                  src={pexelsUrl(activeProduct.img, 800, 1000)}
                  alt={activeProduct.name}
                  className="h-full w-full object-cover [filter:saturate(.9)_contrast(1.04)]"
                />
                <span className="absolute left-4 top-4 bg-ink px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-brass">
                  {activeProduct.ref}
                </span>
              </div>

              <div className="flex flex-col justify-between p-6 md:col-span-7 md:p-10">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-brass-deep">
                        {activeProduct.category}
                      </p>
                      <h3
                        id="modal-prod-title"
                        className="mt-1 font-display text-4xl leading-none text-ink md:text-5xl"
                      >
                        {activeProduct.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveProduct(null)}
                      aria-label="Close product specification"
                      className="flex h-10 w-10 shrink-0 items-center justify-center border border-ink/20 text-ink transition-colors hover:bg-ink hover:text-bone"
                    >
                      ✕
                    </button>
                  </div>

                  <dl className="mt-6 divide-y divide-ink/12 border-y border-ink/15 text-xs">
                    <div className="grid grid-cols-[120px_1fr] gap-3 py-2.5">
                      <dt className="font-mono uppercase tracking-[0.14em] text-brass-deep">
                        Reference
                      </dt>
                      <dd className="font-mono font-medium text-ink">
                        {activeProduct.ref}
                      </dd>
                    </div>
                    <div className="grid grid-cols-[120px_1fr] gap-3 py-2.5">
                      <dt className="font-mono uppercase tracking-[0.14em] text-brass-deep">
                        Fabric & GSM
                      </dt>
                      <dd className="text-ink/85">
                        {activeProduct.fabric} · {activeProduct.gsm}
                      </dd>
                    </div>
                    <div className="grid grid-cols-[120px_1fr] gap-3 py-2.5">
                      <dt className="font-mono uppercase tracking-[0.14em] text-brass-deep">
                        Size & Fit
                      </dt>
                      <dd className="text-ink/85">
                        {activeProduct.sizes} ({activeProduct.fits})
                      </dd>
                    </div>
                    <div className="grid grid-cols-[120px_1fr] gap-3 py-2.5">
                      <dt className="font-mono uppercase tracking-[0.14em] text-brass-deep">
                        Printing
                      </dt>
                      <dd className="text-ink/85">
                        {activeProduct.printing.join(" · ")}
                      </dd>
                    </div>
                    <div className="grid grid-cols-[120px_1fr] gap-3 py-2.5">
                      <dt className="font-mono uppercase tracking-[0.14em] text-brass-deep">
                        Embroidery
                      </dt>
                      <dd className="text-ink/85">
                        {activeProduct.embroidery.join(" · ")}
                      </dd>
                    </div>
                    <div className="grid grid-cols-[120px_1fr] gap-3 py-2.5">
                      <dt className="font-mono uppercase tracking-[0.14em] text-brass-deep">
                        Customisation
                      </dt>
                      <dd className="flex flex-wrap gap-1.5">
                        {activeProduct.customization.map((opt) => (
                          <span
                            key={opt}
                            className="border border-ink/20 bg-sand/50 px-2 py-0.5 text-[11px] text-ink/85"
                          >
                            {opt}
                          </span>
                        ))}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleQuote(activeProduct)}
                    className="inline-flex flex-1 items-center justify-center gap-2 bg-ink px-5 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-bone transition-colors hover:bg-brass-deep"
                  >
                    <span>Request a Quote</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCustomize(activeProduct)}
                    className="inline-flex items-center justify-center border border-ink px-5 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-ink hover:text-bone"
                  >
                    Customize in 360° Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const catId = activeProduct.catalogueId;
                      setActiveProduct(null);
                      openCatalogue(catId, 0);
                    }}
                    className="inline-flex items-center justify-center border border-ink/25 px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.15em] text-ink/80 transition-colors hover:border-ink hover:text-ink"
                  >
                    Open Catalogue
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
