import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "../utils/cn";
import { PageFlip } from "../lib/pageFlip";
import {
  BRAND,
  CATALOGUES,
  CATALOGUE_TOC,
  Catalogue,
  CatalogueProduct,
  PEXELS,
  pexelsUrl,
} from "../data/siteData";
import {
  ArrowRight,
  METALLIC_TEXT_STYLE,
  Reveal,
  SmartImage,
  WordHeading,
  useScrollLock,
  useSite,
} from "./ui";

const TOTAL_PAGES = 12;
const LAST_PAGE = TOTAL_PAGES - 1;
const HARD_PAGES = new Set([0, LAST_PAGE]);
const ZOOM_LEVELS = [1, 1.25, 1.5, 2, 2.5, 3];

const FlipbookActionContext = createContext<{
  goTo: (page: number) => void;
  quote: () => void;
}>({
  goTo: () => {},
  quote: () => {},
});

function BookCoverFace({ c }: { c: Catalogue }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-charcoal text-bone select-none">
      <SmartImage
        src={pexelsUrl(c.cover, 640, 880)}
        alt={`${c.subtitle} hardcover book cover`}
        className="absolute inset-0 [filter:saturate(.8)_contrast(1.05)]"
        style={{ objectPosition: c.coverPos }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0b] via-[#0c0c0b]/45 to-[#0c0c0b]/25" />
      <div className="cloth absolute inset-0 opacity-80" />
      <div
        className="absolute inset-y-0 left-0 w-[6%]"
        style={{
          background:
            "linear-gradient(90deg,rgba(0,0,0,.6),rgba(255,255,255,.12) 55%,rgba(0,0,0,.5) 62%,transparent)",
        }}
      />
      <div className="absolute inset-[5%] left-[11%] border border-brass/40" />

      <div className="absolute left-[15%] right-[9%] top-[9%] flex items-start justify-between">
        <span className="font-display text-[15px] tracking-[0.18em] sm:text-[18px] md:text-[19px]">
          {BRAND.short}
        </span>
        <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-bone/70 sm:text-[9px]">
          No. {c.no}
        </span>
      </div>

      <div className="absolute bottom-[10%] left-[15%] right-[9%]">
        <div
          className="mb-2 font-mono text-[8px] uppercase tracking-[0.28em] sm:text-[9px]"
          style={METALLIC_TEXT_STYLE}
        >
          {c.category}
        </div>
        <div className="font-display text-[32px] leading-[0.9] tracking-[-0.02em] sm:text-[42px] md:text-[48px]">
          {c.title}
        </div>
        <div className="mt-1 font-display text-[14px] italic text-bone/85 sm:text-[18px] md:text-[20px]">
          {c.subtitle}
        </div>
        <div className="mt-3 flex items-end justify-between border-t border-brass/40 pt-2 sm:mt-4 sm:pt-2.5">
          <span className="font-mono text-[7px] uppercase leading-[1.5] tracking-[0.2em] text-bone/65 sm:text-[7.5px]">
            Catalogue
            <br />
            Collection
          </span>
          <span
            className="font-display text-[24px] leading-none sm:text-[30px] md:text-[33px]"
            style={METALLIC_TEXT_STYLE}
          >
            {c.year}
          </span>
        </div>
      </div>
    </div>
  );
}

export function Book3D({ c }: { c: Catalogue }) {
  return (
    <div className="book-scene mx-auto w-[94%] max-w-[270px] sm:w-[64%]">
      <div
        className="book-3d"
        style={{ "--T": "clamp(22px, 2.6vw, 38px)" } as React.CSSProperties}
      >
        <div
          className="book-face inset-0 pointer-events-none"
          style={{
            transform: "translateZ(calc(var(--T) / -2)) rotateY(180deg)",
            background: c.tone,
          }}
        />
        <div
          className="book-face top-0 flex h-full items-center justify-center overflow-hidden"
          style={{
            width: "var(--T)",
            left: 0,
            transform: "translateX(calc(var(--T) / -2)) rotateY(-90deg)",
            background: `linear-gradient(90deg, rgba(0,0,0,.45), ${c.tone} 25%, ${c.tone} 70%, rgba(0,0,0,.5))`,
          }}
        >
          <span className="cloth absolute inset-0" />
          <span
            className="relative whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.22em] text-bone/85"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            {c.title} · {c.year}
          </span>
          <span className="absolute inset-x-1 top-3 h-px bg-brass/60" />
          <span className="absolute inset-x-1 bottom-3 h-px bg-brass/60" />
        </div>
        <div
          className="book-face page-edge top-0 h-full"
          style={{
            width: "var(--T)",
            left: "100%",
            transform: "translateX(calc(var(--T) / -2)) rotateY(90deg)",
          }}
        />
        <div
          className="book-face inset-0 shadow-[inset_0_0_0_1px_rgba(255,255,255,.06)]"
          style={{ transform: "translateZ(calc(var(--T) / 2))" }}
        >
          <BookCoverFace c={c} />
        </div>
        <div className="book-shadow" aria-hidden="true" />
      </div>
    </div>
  );
}

function PageFolio({
  index,
  c,
  dark,
}: {
  index: number;
  c: Catalogue;
  dark?: boolean;
}) {
  const isLeft = index % 2 === 1;
  return (
    <div
      className={cn(
        "absolute bottom-[26px] z-20 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em]",
        isLeft ? "left-[44px]" : "right-[44px] flex-row-reverse",
        dark ? "text-bone/50" : "text-[#1b1b19]/55"
      )}
    >
      <span className="text-[12px] tracking-normal">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="h-px w-6 bg-current opacity-50" />
      <span>
        {BRAND.short} · {c.title} {c.year}
      </span>
    </div>
  );
}

function PaperPage({
  index,
  children,
  className,
}: {
  index: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "page-inner paper-grain text-[#1b1b19]",
        index % 2 === 1 ? "gutter-left" : "gutter-right",
        className
      )}
    >
      {children}
    </div>
  );
}

function FrontCoverPage({ c, thumb }: { c: Catalogue; thumb?: boolean }) {
  return (
    <div className="page-inner overflow-hidden bg-charcoal text-bone">
      <SmartImage
        eager={!thumb}
        src={pexelsUrl(c.cover, 900, 1230)}
        alt={`${c.subtitle} catalogue cover`}
        className="absolute inset-0 [filter:saturate(.8)_contrast(1.05)]"
        style={{ objectPosition: c.coverPos }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0b] via-[#0c0c0b]/45 to-[#0c0c0b]/25" />
      <div className="cloth absolute inset-0 opacity-70" />
      <div
        className="absolute inset-y-0 left-0 w-[34px]"
        style={{
          background:
            "linear-gradient(90deg,rgba(0,0,0,.6),rgba(255,255,255,.1) 55%,rgba(0,0,0,.45) 60%,transparent)",
        }}
      />
      <div className="absolute inset-[26px] left-[52px] border border-brass/40" />

      <div className="absolute left-[78px] right-[52px] top-[62px] flex items-start justify-between">
        <div>
          <div className="font-display text-[26px] tracking-[0.18em]">
            {BRAND.short}
          </div>
          <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.38em] text-bone/60">
            {BRAND.tagline}
          </div>
        </div>
        <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-bone/70">
          No. {c.no}
        </div>
      </div>

      <div className="absolute bottom-[78px] left-[78px] right-[52px]">
        <div
          className="mb-5 font-mono text-[11px] uppercase tracking-[0.3em]"
          style={METALLIC_TEXT_STYLE}
        >
          {c.category}
        </div>
        <div className="font-display text-[104px] leading-[0.9] tracking-[-0.02em]">
          {c.title}
        </div>
        <div className="mt-3 font-display text-[34px] italic text-bone/85">
          {c.subtitle}
        </div>
        <div className="mt-8 flex items-end justify-between border-t border-brass/40 pt-5">
          <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-bone/65">
            Product Catalogue
            <br />
            Ref. MAW-{c.code}-{c.year.slice(2)}
          </div>
          <div
            className="font-display text-[64px] leading-none"
            style={METALLIC_TEXT_STYLE}
          >
            {c.year}
          </div>
        </div>
      </div>
    </div>
  );
}

function WelcomePage({ c }: { c: Catalogue }) {
  return (
    <div
      className="page-inner overflow-hidden bg-charcoal text-bone"
      style={{
        backgroundImage:
          "radial-gradient(circle at 20% 0%, rgba(179,160,119,.12), transparent 55%)",
      }}
    >
      <div className="cloth absolute inset-0" />
      <div className="absolute inset-y-0 right-0 w-[40px] bg-gradient-to-l from-black/40 to-transparent" />
      <div className="absolute inset-0 px-[56px] py-[64px]">
        <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-brass">
          Introduction
        </div>
        <h3 className="mt-6 font-display text-[62px] leading-[0.98]">
          {c.subtitle.split(" ").slice(0, 2).join(" ")}
          <br />
          <span className="italic text-brass">{c.year} Edition</span>
        </h3>
        <div className="mt-8 h-px w-16 bg-brass/60" />
        <p className="mt-8 max-w-[420px] text-[15px] leading-[1.75] text-bone/80">
          {c.intro}
        </p>
        <p className="mt-6 max-w-[420px] text-[13px] leading-[1.75] text-bone/60">
          Every silhouette in this volume can be manufactured to your club or brand specification — including Pantone colour matching, sublimation, embroidery, custom neck labels, and squad-packed presentation.
        </p>
        <div className="absolute inset-x-[56px] bottom-[56px] border-t border-bone/15 pt-5 font-mono text-[9.5px] uppercase leading-[1.8] tracking-[0.2em] text-bone/50">
          {BRAND.name} · International B2B Edition
          <br />
          Reference Code: MAW-{c.code}-{c.year}
        </div>
      </div>
    </div>
  );
}

function ContentsPage({ c, index }: { c: Catalogue; index: number }) {
  const { goTo } = useContext(FlipbookActionContext);
  const items = CATALOGUE_TOC.slice(1);

  return (
    <PaperPage index={index}>
      <div className="absolute inset-0 px-[56px] py-[64px]">
        <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-brass-deep">
          Index
        </div>
        <h3 className="mt-5 font-display text-[68px] leading-none">
          Contents
        </h3>
        <ol className="mt-12 divide-y divide-[#1b1b19]/12 border-y border-[#1b1b19]/12">
          {items.map((item, idx) => (
            <li key={item.title}>
              <button
                type="button"
                onClick={() => goTo(item.page)}
                className="flex w-full items-baseline gap-5 py-[15px] text-left transition-colors hover:text-brass-deep"
              >
                <span className="w-7 font-mono text-[11px] text-[#1b1b19]/45">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 font-display text-[27px] leading-none">
                  {item.title}
                </span>
                <span className="font-mono text-[12px] text-[#1b1b19]/60">
                  {String(item.page + 1).padStart(2, "0")}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <PageFolio index={index} c={c} />
    </PaperPage>
  );
}

function EditorialSpreadPage({
  c,
  index,
  which,
}: {
  c: Catalogue;
  index: number;
  which: 0 | 1;
}) {
  const imgId = c.editorial[which];
  const copy =
    which === 0
      ? {
          k: "The Collection",
          t: c.quote,
          p: `Precision-engineered ${c.category.toLowerCase()} garments developed for international clubs, private-label brands and distributors.`,
        }
      : {
          k: "Made to Order",
          t: "Developed around your brief.",
          p: "Fabric weight, fit grading, colourways and decoration methods are signed off with your buying team prior to bulk production.",
        };

  return (
    <PaperPage index={index} className="bg-charcoal">
      <SmartImage
        eager
        src={pexelsUrl(imgId, 900, 1230)}
        alt={`${c.category} editorial photograph`}
        className="absolute inset-0 [filter:saturate(.85)_contrast(1.04)]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/10" />
      <div className="absolute inset-x-[48px] bottom-[84px] z-20 text-bone">
        <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-brass">
          {copy.k}
        </div>
        <p className="mt-4 font-display text-[50px] leading-[1.02]">{copy.t}</p>
        <p className="mt-5 max-w-[380px] text-[13.5px] leading-[1.7] text-bone/80">
          {copy.p}
        </p>
      </div>
      <PageFolio index={index} c={c} dark />
    </PaperPage>
  );
}

function CatalogueProductEntry({
  p,
  flip,
  thumb,
}: {
  p: CatalogueProduct;
  flip: boolean;
  thumb?: boolean;
}) {
  return (
    <article className={cn("flex h-[296px] gap-6", flip && "flex-row-reverse")}>
      <div className="relative h-full w-[210px] shrink-0 overflow-hidden bg-[#d9d2c3]">
        <SmartImage
          eager={!thumb}
          src={pexelsUrl(p.img, 520, 660)}
          alt={`${p.name} — ${p.fabric}`}
          className="[filter:saturate(.9)_contrast(1.03)]"
        />
        <div className="absolute left-0 top-0 bg-[#121211] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-brass">
          {p.ref}
        </div>
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/75 to-transparent px-3 py-2 font-mono text-[8.5px] uppercase tracking-[0.16em] text-bone/90">
          Sizes: {p.sizes}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div>
          <h4 className="font-display text-[29px] leading-[1.02]">{p.name}</h4>
          <p className="mt-2 text-[12px] leading-[1.55] text-[#1b1b19]/75">
            {p.desc}
          </p>
        </div>

        <dl className="space-y-2 text-[10.5px]">
          <div className="flex gap-2.5 border-t border-[#1b1b19]/15 pt-2">
            <dt className="w-[68px] shrink-0 font-mono uppercase tracking-[0.12em] text-brass-deep">
              Material
            </dt>
            <dd className="text-[#1b1b19]/85">
              {p.fabric} ({p.gsm})
            </dd>
          </div>
          <div className="flex gap-2.5 border-t border-[#1b1b19]/15 pt-2">
            <dt className="w-[68px] shrink-0 font-mono uppercase tracking-[0.12em] text-brass-deep">
              Print / Emb
            </dt>
            <dd className="text-[#1b1b19]/80">
              {p.printing} · {p.embroidery}
            </dd>
          </div>
          <div className="flex gap-2.5 border-t border-[#1b1b19]/15 pt-2">
            <dt className="w-[68px] shrink-0 font-mono uppercase tracking-[0.12em] text-brass-deep">
              Custom
            </dt>
            <dd className="flex flex-wrap gap-1">
              {p.options.map((opt) => (
                <span
                  key={opt}
                  className="border border-[#1b1b19]/25 px-1.5 py-[2px] text-[9.5px] leading-tight text-[#1b1b19]/80"
                >
                  {opt}
                </span>
              ))}
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

function ProductListingPage({
  c,
  index,
  from,
  label,
  thumb,
}: {
  c: Catalogue;
  index: number;
  from: number;
  label: string;
  thumb?: boolean;
}) {
  const pair = c.products.slice(from, from + 2);
  return (
    <PaperPage index={index}>
      <div className="absolute inset-0 px-[44px] pt-[46px]">
        <header className="flex items-baseline justify-between border-b border-[#1b1b19]/20 pb-3 font-mono text-[10px] uppercase tracking-[0.24em]">
          <span className="text-brass-deep">{label}</span>
          <span className="text-[#1b1b19]/55">{c.category}</span>
        </header>
        <div className="mt-6 space-y-[24px]">
          {pair.map((p, idx) => (
            <CatalogueProductEntry
              key={p.ref}
              p={p}
              flip={(index + idx) % 2 === 0}
              thumb={thumb}
            />
          ))}
        </div>
      </div>
      <PageFolio index={index} c={c} />
    </PaperPage>
  );
}

function CustomisationPage({
  c,
  index,
  thumb,
}: {
  c: Catalogue;
  index: number;
  thumb?: boolean;
}) {
  const groups = [
    {
      n: "A",
      t: "Printing & Embroidery",
      items: [
        "Sublimation printing",
        "3D & flat embroidery",
        "Screen printing",
        "Heat-transfer printing",
      ],
    },
    {
      n: "B",
      t: "Branding & Trims",
      items: [
        "Woven neck labels",
        "Heat-seal care prints",
        "Custom hang tags",
        "Branded polybags",
      ],
    },
    {
      n: "C",
      t: "Pattern & Sampling",
      items: [
        "Pantone colour matching",
        "Fabric GSM selection",
        "Pre-production samples",
      ],
    },
  ];

  return (
    <PaperPage index={index}>
      <div className="absolute inset-0 px-[48px] pt-[48px]">
        <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-brass-deep">
          Customisation
        </div>
        <h3 className="mt-4 font-display text-[58px] leading-[0.98]">
          Make it <span className="italic text-brass-deep">yours.</span>
        </h3>
        <div className="mt-7 grid grid-cols-2 gap-4">
          <div className="h-[150px] overflow-hidden bg-[#d9d2c3]">
            <SmartImage
              eager={!thumb}
              src={pexelsUrl(PEXELS.threads, 500, 320)}
              alt="Embroidery thread cones"
            />
          </div>
          <div className="h-[150px] overflow-hidden bg-[#d9d2c3]">
            <SmartImage
              eager={!thumb}
              src={pexelsUrl(PEXELS.screenPrint, 500, 320)}
              alt="Screen printing sportswear"
            />
          </div>
        </div>
        <div className="mt-7 space-y-5">
          {groups.map((g) => (
            <div
              key={g.n}
              className="grid grid-cols-[34px_1fr] gap-3 border-t border-[#1b1b19]/15 pt-4"
            >
              <span className="font-display text-[26px] italic leading-none text-brass-deep">
                {g.n}
              </span>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#1b1b19]/60">
                  {g.t}
                </div>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13.5px]">
                  {g.items.map((it) => (
                    <span key={it}>{it}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex gap-2" aria-hidden="true">
          {[
            "#121211",
            "#f2eee6",
            "#6e2a2a",
            "#23323f",
            "#2d3b2e",
            "#b3a077",
            "#c9892b",
            "#3c5a8a",
          ].map((col) => (
            <span
              key={col}
              className="h-5 flex-1 border border-black/10"
              style={{ background: col }}
            />
          ))}
        </div>
      </div>
      <PageFolio index={index} c={c} />
    </PaperPage>
  );
}

function SpecificationsPage({ c, index }: { c: Catalogue; index: number }) {
  const specs = [
    ["Sizing", "XS, S, M, L, XL, XXL standard; youth and extended grading available"],
    ["Fit Options", "Regular fit, Slim fit, and Athletic fit blocks per style"],
    ["Fabrics", "Performance polyester, air-mesh, interlock, cotton pique, fleece & compression"],
    ["Decoration", "Sublimation, 3D embroidery, screen printing, silicone & heat-transfer"],
    ["Labelling", "Woven damask neck labels, heat-seal inner prints, and swing tags"],
    ["Packing", "Individual branded polybags, squad-sorted bundles, or export cartons"],
    ["Sampling", "Pre-production prototype samples provided for buyer sign-off"],
  ];
  const steps = [
    "Send your brief",
    "Receive a quotation",
    "Approve samples",
    "Production & dispatch",
  ];

  return (
    <PaperPage index={index}>
      <div className="absolute inset-0 px-[48px] pt-[48px]">
        <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-brass-deep">
          Specifications
        </div>
        <h3 className="mt-4 font-display text-[54px] leading-none">
          Ordering information
        </h3>
        <dl className="mt-7 border-t border-[#1b1b19]/25">
          {specs.map(([k, v]) => (
            <div
              key={k}
              className="grid grid-cols-[110px_1fr] gap-4 border-b border-[#1b1b19]/12 py-[11px]"
            >
              <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-brass-deep">
                {k}
              </dt>
              <dd className="text-[13px] leading-snug text-[#1b1b19]/85">
                {v}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 font-mono text-[10px] uppercase tracking-[0.3em] text-brass-deep">
          Request for quotation
        </div>
        <ol className="mt-4 grid grid-cols-4 gap-3">
          {steps.map((st, idx) => (
            <li key={st} className="border-t-2 border-[#1b1b19] pt-3">
              <span className="font-display text-[28px] italic leading-none text-brass-deep">
                {idx + 1}
              </span>
              <p className="mt-2 text-[11.5px] leading-snug">{st}</p>
            </li>
          ))}
        </ol>
      </div>
      <PageFolio index={index} c={c} />
    </PaperPage>
  );
}

function ContactPage({ c }: { c: Catalogue }) {
  const { quote } = useContext(FlipbookActionContext);
  return (
    <div className="page-inner overflow-hidden bg-charcoal text-bone">
      <div className="cloth absolute inset-0" />
      <div className="absolute inset-y-0 left-0 w-[40px] bg-gradient-to-r from-black/40 to-transparent" />
      <div className="absolute inset-0 px-[56px] py-[64px]">
        <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-brass">
          Enquiries
        </div>
        <h3 className="mt-6 font-display text-[66px] leading-[0.98]">
          Let&apos;s build
          <br />
          <span className="italic text-brass">your range.</span>
        </h3>
        <p className="mt-8 max-w-[400px] text-[14.5px] leading-[1.75] text-bone/75">
          Share your target references, squad or wholesale quantities, and branding requirements. Our merchandising team will respond with a structured quotation and sampling schedule.
        </p>
        <dl className="mt-10 space-y-5 text-[14px]">
          <div>
            <dt className="font-mono text-[9.5px] uppercase tracking-[0.24em] text-bone/45">
              Email
            </dt>
            <dd className="mt-1">{BRAND.email}</dd>
          </div>
          <div>
            <dt className="font-mono text-[9.5px] uppercase tracking-[0.24em] text-bone/45">
              Telephone
            </dt>
            <dd className="mt-1">{BRAND.phone}</dd>
          </div>
          <div>
            <dt className="font-mono text-[9.5px] uppercase tracking-[0.24em] text-bone/45">
              Volume
            </dt>
            <dd className="mt-1">
              {c.title} — {c.subtitle} {c.year}
            </dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={quote}
          className="mt-12 inline-flex items-center gap-3 bg-brass px-8 py-4 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#121211] transition-colors hover:bg-bone"
        >
          Request a quote →
        </button>
        <p className="absolute inset-x-[56px] bottom-[56px] font-mono text-[9px] uppercase leading-[1.8] tracking-[0.2em] text-bone/45">
          {BRAND.name} · B2B Manufacturing Catalogue
        </p>
      </div>
    </div>
  );
}

function BackCoverPage({ c }: { c: Catalogue }) {
  return (
    <div className="page-inner overflow-hidden bg-[#121211] text-bone">
      <div className="cloth absolute inset-0" />
      <div
        className="absolute inset-y-0 right-0 w-[34px]"
        style={{
          background:
            "linear-gradient(270deg,rgba(0,0,0,.6),rgba(255,255,255,.08) 55%,rgba(0,0,0,.45) 60%,transparent)",
        }}
      />
      <div className="absolute inset-[26px] right-[52px] border border-brass/30" />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <svg
          viewBox="0 0 32 32"
          className="h-14 w-14 text-brass"
          aria-hidden="true"
        >
          <rect
            x="0.75"
            y="0.75"
            width="30.5"
            height="30.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M7 24V9l9 9 9-9v15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
        <div className="mt-8 font-display text-[40px] tracking-[0.2em]">
          {BRAND.short}
        </div>
        <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.4em] text-bone/55">
          {BRAND.tagline}
        </div>
        <div className="mt-14 font-display text-[22px] italic text-brass">
          Engineered for the game.
        </div>
      </div>
      <div className="absolute bottom-[64px] left-[64px] right-[88px] flex items-end justify-between">
        <div className="font-mono text-[9.5px] uppercase leading-[1.8] tracking-[0.22em] text-bone/45">
          {c.title} — {c.subtitle}
          <br />
          Collection {c.year} · Ref. MAW-{c.code}-{c.year.slice(2)}
        </div>
        <div className="flex h-10 items-end gap-[2px]" aria-hidden="true">
          {Array.from({ length: 34 }).map((_, o) => (
            <span
              key={o}
              className="block bg-bone/70"
              style={{
                width: (o * 7) % 3 === 0 ? 3 : 1.5,
                height: `${70 + ((o * 13) % 30)}%`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CataloguePageRenderer({
  c,
  index,
  thumb = false,
}: {
  c: Catalogue;
  index: number;
  thumb?: boolean;
}) {
  switch (index) {
    case 0:
      return <FrontCoverPage c={c} thumb={thumb} />;
    case 1:
      return <WelcomePage c={c} />;
    case 2:
      return <ContentsPage c={c} index={index} />;
    case 3:
      return <EditorialSpreadPage c={c} index={index} which={0} />;
    case 4:
      return (
        <ProductListingPage
          c={c}
          index={index}
          from={0}
          label="Collection I"
          thumb={thumb}
        />
      );
    case 5:
      return (
        <ProductListingPage
          c={c}
          index={index}
          from={2}
          label="Collection II"
          thumb={thumb}
        />
      );
    case 6:
      return <EditorialSpreadPage c={c} index={index} which={1} />;
    case 7:
      return (
        <ProductListingPage
          c={c}
          index={index}
          from={4}
          label="Collection III"
          thumb={thumb}
        />
      );
    case 8:
      return <CustomisationPage c={c} index={index} thumb={thumb} />;
    case 9:
      return <SpecificationsPage c={c} index={index} />;
    case 10:
      return <ContactPage c={c} />;
    default:
      return <BackCoverPage c={c} />;
  }
}

function FlipbookHost({
  c,
  pageW,
  pageH,
  hostW,
  scale,
  startPage,
  apiRef,
  onFlip,
  isMobile,
}: {
  c: Catalogue;
  isMobile: boolean;
  pageW: number;
  pageH: number;
  hostW: number;
  scale: number;
  startPage: number;
  apiRef: React.MutableRefObject<PageFlip | null>;
  onFlip: (page: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const latestRef = useRef({ startPage, onFlip });
  latestRef.current = { startPage, onFlip };

  const [pageElements] = useState(() =>
    Array.from({ length: TOTAL_PAGES }, (_, i) => {
      const el = document.createElement("div");
      el.className = "page";
      if (HARD_PAGES.has(i)) el.setAttribute("data-density", "hard");
      return el;
    })
  );

  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    pageElements.forEach((el, idx) => {
      el.className = "page";
      el.style.cssText = "";
      if (HARD_PAGES.has(idx)) {
        el.setAttribute("data-density", "hard");
      } else {
        el.removeAttribute("data-density");
      }
    });

    const host = document.createElement("div");
    host.className = "flip-host";
    host.style.cssText = `position:relative;width:${hostW}px;height:${pageH}px;--s:${scale};`;
    root.appendChild(host);

    const instance = new PageFlip(host, {
      width: pageW,
      height: pageH,
      size: "fixed",
      startPage: Math.min(latestRef.current.startPage, LAST_PAGE),
      showCover: true,
      drawShadow: !isMobile,
      maxShadowOpacity: 0.6,
      // Mobile gets immediate page changes; desktop keeps the full page-curl animation.
      flippingTime: isMobile ? 1 : 850,
      usePortrait: true,
      autoSize: false,
      mobileScrollSupport: true,
      swipeDistance: 24,
      showPageCorners: !isMobile,
      clickEventForward: true,
      useMouseEvents: true,
      disableFlipByClick: false,
      startZIndex: 0,
    });

    instance.loadFromHTML(pageElements);
    instance.on("flip", (ev: any) =>
      latestRef.current.onFlip(Number(ev.data))
    );
    apiRef.current = instance;
    latestRef.current.onFlip(instance.getCurrentPageIndex());

    return () => {
      apiRef.current = null;
      try {
        instance.destroy();
      } catch {
        // ignore cleanup errors
      }
      host.remove();
    };
  }, [pageElements, pageW, pageH, hostW, scale, apiRef, isMobile]);

  return (
    <>
      <div ref={containerRef} />
      {pageElements.map((el, idx) =>
        createPortal(
          <CataloguePageRenderer c={c} index={idx} />,
          el,
          `page-${idx}`
        )
      )}
    </>
  );
}

function IconButton({
  label,
  onClick,
  children,
  active,
  disabled,
  className,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cn(
        "flex h-10 w-10 items-center justify-center text-bone/80 transition-colors hover:bg-bone/10 hover:text-bone disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent",
        active && "bg-bone/10 text-brass",
        className
      )}
    >
      {children}
    </button>
  );
}

export function FlipbookModal({
  catalogue,
  startPage = 0,
  onClose,
  onQuote,
}: {
  catalogue: Catalogue;
  startPage?: number;
  onClose: () => void;
  onQuote: () => void;
}) {
  useScrollLock(true);

  const dialogRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<PageFlip | null>(null);
  const currentPageRef = useRef(startPage);

  const [currentPage, setCurrentPage] = useState(startPage);
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });
  const [zoomIdx, setZoomIdx] = useState(0);
  const [drawer, setDrawer] = useState<"toc" | "thumbs" | null>(null);
  const [visible, setVisible] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHint, setShowHint] = useState(true);

  const canFullscreen =
    typeof document !== "undefined" && !!document.fullscreenEnabled;
  const previousFocusRef = useRef<Element | null>(null);
  const zoom = ZOOM_LEVELS[zoomIdx];

  const handleClose = useCallback(() => {
    setVisible(false);
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    setTimeout(onClose, 340);
  }, [onClose]);

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    const raf = requestAnimationFrame(() => setVisible(true));
    dialogRef.current?.focus();
    const timer = setTimeout(() => setShowHint(false), 5500);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      (previousFocusRef.current as HTMLElement | null)?.focus?.();
    };
  }, []);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () =>
      setStageSize({
        w: Math.round(el.clientWidth),
        h: Math.round(el.clientHeight),
      });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const isSpread = stageSize.w >= 780;

  const dimensions = useMemo(() => {
    if (!stageSize.w || !stageSize.h) return null;
    const padX = isSpread ? 150 : 20;
    const availW = Math.max(120, stageSize.w - padX);
    const availH = Math.max(120, stageSize.h - (isSpread ? 40 : 28));
    const ratio =
      Math.min(availW / (isSpread ? 1200 : 600), availH / 800, 1.3) * zoom;
    const pageW = Math.max(100, Math.floor(600 * ratio));
    const pageH = Math.round((pageW * 4) / 3);
    return {
      pageW,
      pageH,
      hostW: isSpread ? pageW * 2 : pageW,
      scale: pageW / 600,
    };
  }, [stageSize, isSpread, zoom]);

  useEffect(() => {
    const el = stageRef.current;
    if (el) {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
    }
  }, [zoomIdx, dimensions?.pageW]);

  const onFlip = useCallback((p: number) => {
    currentPageRef.current = p;
    setCurrentPage(p);
  }, []);

  const goTo = useCallback((target: number) => {
    const api = apiRef.current;
    if (!api) return;
    const clamped = Math.max(0, Math.min(LAST_PAGE, target));
    api.flip(clamped);
    setDrawer((prev) => (prev === "toc" ? null : prev));
  }, []);

  const flipNext = useCallback(() => {
    apiRef.current?.flipNext();
  }, []);

  const flipPrev = useCallback(() => {
    apiRef.current?.flipPrev();
  }, []);

  const zoomIn = () =>
    setZoomIdx((i) => Math.min(ZOOM_LEVELS.length - 1, i + 1));
  const zoomOut = () => setZoomIdx((i) => Math.max(0, i - 1));

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await dialogRef.current?.requestFullscreen();
      }
    } catch {
      // ignore fullscreen errors
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      if (drawer) setDrawer(null);
      else handleClose();
    } else if (e.key === "ArrowRight") {
      flipNext();
    } else if (e.key === "ArrowLeft") {
      flipPrev();
    } else if (e.key === "Home") {
      goTo(0);
    } else if (e.key === "End") {
      goTo(LAST_PAGE);
    } else if (e.key === "+" || e.key === "=") {
      zoomIn();
    } else if (e.key === "-") {
      zoomOut();
    }
  };

  const ctxValue = useMemo(
    () => ({ goTo, quote: onQuote }),
    [goTo, onQuote]
  );

  const pageLabel =
    currentPage === 0
      ? "Front cover"
      : currentPage === LAST_PAGE
        ? "Back cover"
        : isSpread
          ? `Pages ${currentPage + 1}–${currentPage + 2}`
          : `Page ${currentPage + 1}`;

  const isThumbActive = (idx: number) =>
    isSpread
      ? currentPage === 0
        ? idx === 0
        : currentPage === LAST_PAGE
          ? idx === LAST_PAGE
          : idx === currentPage || idx === currentPage + 1
      : idx === currentPage;

  const centerOffset =
    dimensions && isSpread && zoomIdx === 0
      ? currentPage === 0
        ? -dimensions.pageW / 2
        : currentPage === LAST_PAGE
          ? dimensions.pageW / 2
          : 0
      : 0;

  const atEnd = currentPage >= LAST_PAGE;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${catalogue.title} — ${catalogue.subtitle} ${catalogue.year} catalogue`}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-[200] flex flex-col bg-[#0d0d0c] text-bone outline-none"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "scale(1.03)",
        transition: "opacity 0.4s var(--ease), transform 0.65s var(--ease)",
      }}
    >
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-bone/10 px-3 md:h-16 md:px-5">
        <div className="min-w-0 pl-1">
          <p className="eyebrow truncate text-[9.5px] text-brass md:text-[10px]">
            {catalogue.category} · {catalogue.year}
          </p>
          <h2 className="truncate font-display text-[20px] leading-tight md:text-[24px]">
            {catalogue.title}{" "}
            <span className="italic text-bone/60">— {catalogue.subtitle}</span>
          </h2>
        </div>

        <div className="flex shrink-0 items-center">
          <IconButton
            label="Table of contents"
            active={drawer === "toc"}
            onClick={() => setDrawer((d) => (d === "toc" ? null : "toc"))}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-[18px] w-[18px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />
            </svg>
          </IconButton>

          <IconButton
            label="Thumbnails"
            active={drawer === "thumbs"}
            onClick={() => setDrawer((d) => (d === "thumbs" ? null : "thumbs"))}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-[18px] w-[18px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="4" y="4" width="6" height="6" />
              <rect x="14" y="4" width="6" height="6" />
              <rect x="4" y="14" width="6" height="6" />
              <rect x="14" y="14" width="6" height="6" />
            </svg>
          </IconButton>

          <span className="mx-1 hidden h-5 w-px bg-bone/15 sm:block" />

          <IconButton
            label="Zoom out"
            onClick={zoomOut}
            disabled={zoomIdx === 0}
            className="hidden sm:flex"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-[18px] w-[18px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="6.5" />
              <path d="M20 20l-4.2-4.2M8.5 11h5" />
            </svg>
          </IconButton>

          <button
            type="button"
            onClick={() => setZoomIdx(0)}
            aria-label={`Zoom ${Math.round(zoom * 100)} percent. Reset zoom`}
            className="hidden h-10 w-12 text-center font-mono text-[11px] text-bone/70 hover:text-bone sm:block"
          >
            {Math.round(zoom * 100)}%
          </button>

          <IconButton
            label="Zoom in"
            onClick={zoomIn}
            disabled={zoomIdx === ZOOM_LEVELS.length - 1}
            className="hidden sm:flex"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-[18px] w-[18px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="6.5" />
              <path d="M20 20l-4.2-4.2M11 8.5v5M8.5 11h5" />
            </svg>
          </IconButton>

          {canFullscreen && (
            <IconButton
              label={isFullscreen ? "Exit full screen" : "Full screen"}
              onClick={toggleFullscreen}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-[18px] w-[18px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {isFullscreen ? (
                  <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
                ) : (
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                )}
              </svg>
            </IconButton>
          )}

          <span className="mx-1 h-5 w-px bg-bone/15" />

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close catalogue"
            className="ml-1 flex h-10 items-center gap-2 bg-brass px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-bone md:px-4"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-[18px] w-[18px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
            <span className="hidden md:inline">Close</span>
          </button>
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <div
          ref={stageRef}
          className={cn(
            "thin-scroll absolute inset-0 overflow-auto",
            zoomIdx > 0 && "cursor-grab"
          )}
          style={{
            background:
              "radial-gradient(ellipse at 50% 40%, #232320 0%, #0d0d0c 70%)",
          }}
        >
          <div className="flex min-h-full min-w-full">
            {dimensions && (
              <div
                className="m-auto p-3"
                style={{ padding: isSpread ? "20px 75px" : "14px 10px" }}
              >
                <div
                  className="flip-offset"
                  style={{ transform: `translateX(${centerOffset}px)` }}
                >
                  <FlipbookActionContext.Provider value={ctxValue}>
                    <FlipbookHost
                      key={`${dimensions.pageW}-${dimensions.hostW}`}
                      c={catalogue}
                      pageW={dimensions.pageW}
                      pageH={dimensions.pageH}
                      hostW={dimensions.hostW}
                      scale={dimensions.scale}
                      startPage={currentPageRef.current}
                      apiRef={apiRef}
                      onFlip={onFlip}
                      isMobile={stageSize.w < 640}
                    />
                  </FlipbookActionContext.Provider>
                </div>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={flipPrev}
          disabled={currentPage === 0}
          aria-label="Previous page"
          className="absolute left-3 top-1/2 z-10 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-bone backdrop-blur transition hover:bg-brass hover:text-ink disabled:pointer-events-none disabled:opacity-0 md:flex"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>

        <button
          type="button"
          onClick={flipNext}
          disabled={atEnd}
          aria-label="Next page"
          className="absolute right-3 top-1/2 z-10 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-bone backdrop-blur transition hover:bg-brass hover:text-ink disabled:pointer-events-none disabled:opacity-0 md:flex"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center transition-opacity duration-700",
            showHint ? "opacity-100" : "opacity-0"
          )}
        >
          <span className="eyebrow bg-black/75 px-4 py-2 text-[10px] text-bone/85 backdrop-blur">
            <span className="hidden md:inline">
              Drag a page corner · click a page · use ← → keys
            </span>
            <span className="md:hidden">
              Swipe or tap arrows below to turn the page
            </span>
          </span>
        </div>

        <div
          className={cn(
            "absolute inset-y-0 left-0 z-20 w-[min(340px,88vw)] border-r border-bone/10 bg-[#121211]/97 backdrop-blur-md transition-transform duration-500",
            drawer === "toc" ? "translate-x-0" : "-translate-x-full"
          )}
          style={{ transitionTimingFunction: "var(--ease)" }}
          aria-hidden={drawer !== "toc"}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-bone/10 px-5 py-4">
              <h3 className="font-display text-2xl">Table of contents</h3>
              <IconButton
                label="Close table of contents"
                onClick={() => setDrawer(null)}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </IconButton>
            </div>
            <ol className="flex-1 divide-y divide-bone/10 overflow-y-auto px-5">
              {CATALOGUE_TOC.map((item) => {
                const active = isThumbActive(item.page);
                return (
                  <li key={item.title}>
                    <button
                      type="button"
                      onClick={() => goTo(item.page)}
                      className={cn(
                        "flex w-full items-baseline justify-between py-3.5 text-left transition-colors hover:text-brass",
                        active ? "text-brass" : "text-bone/80"
                      )}
                    >
                      <span className="font-display text-xl">{item.title}</span>
                      <span className="font-mono text-xs text-bone/50">
                        p. {String(item.page + 1).padStart(2, "0")}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="border-t border-bone/10 p-4">
              <button
                type="button"
                onClick={onQuote}
                className="w-full bg-brass py-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-bone"
              >
                Request a quote for {catalogue.category}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "overflow-hidden border-t border-bone/10 bg-[#121211] transition-[max-height] duration-500",
          drawer === "thumbs" ? "max-h-44" : "max-h-0 border-t-0"
        )}
        style={{ transitionTimingFunction: "var(--ease)" }}
        aria-hidden={drawer !== "thumbs"}
      >
        <ol
          aria-label="Page thumbnails"
          className="thin-scroll flex items-center gap-3 overflow-x-auto px-4 py-3"
        >
          {Array.from({ length: TOTAL_PAGES }, (_, idx) => {
            const active = isThumbActive(idx);
            return (
              <li key={idx} className="shrink-0">
                <button
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`Go to page ${idx + 1}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative block overflow-hidden outline-offset-4 transition-all duration-300",
                    active
                      ? "ring-2 ring-brass"
                      : "opacity-70 ring-1 ring-bone/15 hover:opacity-100"
                  )}
                  style={{ width: 600 * 0.15, height: 800 * 0.15 }}
                >
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{ "--s": 0.15 } as React.CSSProperties}
                  >
                    <CataloguePageRenderer c={catalogue} index={idx} thumb />
                  </div>
                  <span className="absolute bottom-1 right-1 z-40 bg-black/70 px-1.5 font-mono text-[9px] text-bone">
                    {idx + 1}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <footer className="flex h-14 shrink-0 items-center justify-between gap-3 border-t border-bone/10 px-3 md:px-5">
        <div className="flex items-center gap-1">
          <IconButton
            label="Previous page"
            onClick={flipPrev}
            disabled={currentPage === 0}
            className="md:hidden"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </IconButton>
          <button
            type="button"
            onClick={() => goTo(0)}
            disabled={currentPage === 0}
            className="hidden px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-bone/60 transition-colors hover:text-brass disabled:opacity-30 md:block"
          >
            ⟲ Cover
          </button>
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
          <p
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone/85"
            aria-live="polite"
            aria-atomic="true"
          >
            {pageLabel}{" "}
            <span className="text-bone/40">/ {TOTAL_PAGES}</span>
          </p>
          <div
            className="h-[2px] w-40 max-w-full bg-bone/10 md:w-72"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={TOTAL_PAGES}
            aria-valuenow={currentPage + 1}
            aria-label="Reading progress"
          >
            <div
              className="h-full bg-brass transition-[width] duration-700"
              style={{
                width: `${((currentPage + (isSpread && currentPage > 0 && currentPage < LAST_PAGE ? 2 : 1)) / TOTAL_PAGES) * 100}%`,
                transitionTimingFunction: "var(--ease)",
              }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1">
          <span className="hidden pr-3 font-mono text-[10px] uppercase tracking-[0.2em] text-bone/45 lg:block">
            {BRAND.short} · {catalogue.year} Edition
          </span>
          <IconButton
            label="Next page"
            onClick={flipNext}
            disabled={atEnd}
            className="md:hidden"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M9 5l7 7-7 7" />
            </svg>
          </IconButton>
          <button
            type="button"
            onClick={() => goTo(LAST_PAGE)}
            disabled={atEnd}
            className="hidden px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-bone/60 transition-colors hover:text-brass disabled:opacity-30 md:block"
          >
            Back ⟳
          </button>
        </div>
      </footer>
    </div>
  );
}

export function CatalogueLibrarySection() {
  const { openCatalogue } = useSite();

  return (
    <section
      id="catalogue"
      aria-labelledby="library-title"
      className="relative overflow-hidden bg-charcoal py-28 text-bone md:py-40"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <WordHeading
              id="library-title"
              as="h2"
              text={"THE CATALOGUE\n*LIBRARY*"}
              className="text-[clamp(3rem,9.2vw,9rem)] leading-[0.9] tracking-[-0.02em]"
            />
          </div>
          <Reveal delay={200} className="lg:col-span-4">
            <p className="max-w-md text-[15px] leading-relaxed text-bone/70 md:text-base">
              Explore six interactive catalogues. Turn pages, browse contents, and zoom in on product details.
            </p>
          </Reveal>
        </div>

        <ul
          className="mt-16 grid grid-cols-2 gap-x-3 gap-y-12 sm:mt-20 sm:gap-x-6 sm:gap-y-16 lg:mt-28 lg:grid-cols-3 lg:gap-y-24"
          role="list"
        >
          {CATALOGUES.map((c, idx) => (
            <li key={c.id}>
              <Reveal delay={(idx % 3) * 120}>
                <button
                  type="button"
                  onClick={() => openCatalogue(c.id, 0)}
                  aria-label={`Open the ${c.title}: ${c.subtitle} ${c.year} catalogue — ${c.category}`}
                  className="book-btn group block w-full px-1 text-left outline-offset-8 sm:px-2 md:px-6"
                >
                  <Book3D c={c} />
                  <div className="relative -mx-2 mt-0 md:-mx-6" aria-hidden="true">
                    <div className="h-3 bg-gradient-to-b from-[#34332e] to-[#1d1d1a] shadow-[0_18px_30px_-8px_rgba(0,0,0,.8)]" />
                    <div className="absolute inset-x-0 top-0 h-px bg-bone/20" />
                  </div>
                  <div className="mt-6 flex items-start justify-between gap-4 px-1">
                    <div className="min-w-0">
                      <p className="eyebrow text-[10px] text-brass">
                        {c.no} · {c.category}
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl leading-tight md:text-3xl">
                        {c.subtitle}
                      </h3>
                      <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-bone/45">
                        {c.year} · {TOTAL_PAGES} pages · {c.products.length} styles
                      </p>
                    </div>
                    <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-bone/25 text-bone transition-all duration-500 group-hover:border-brass group-hover:bg-brass group-hover:text-ink">
                      <ArrowRight />
                    </span>
                  </div>
                </button>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal className="mt-24 grid gap-8 border-t border-bone/10 pt-10 sm:grid-cols-3">
          {[
            [
              "Physical page-turning physics",
              "Drag corners in either direction, click pages or swipe on mobile. Hard covers and soft interior stock curl with dynamic shadows.",
            ],
            [
              "Inspect every specification",
              "Zoom up to 300%, enter full-screen mode, and jump directly to any spread using the table of contents or thumbnail strip.",
            ],
            [
              "Engineered for procurement",
              "Every style lists its reference number, fabric composition, GSM weight, size range, and supported decoration methods.",
            ],
          ].map(([title, desc]) => (
            <div key={title}>
              <h3 className="font-display text-2xl">{title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-bone/55">
                {desc}
              </p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
