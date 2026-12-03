import React, { useEffect, useRef, useState } from "react";
import { cn } from "../utils/cn";
import {
  BRAND,
  BUYER_STEPS,
  CAPABILITIES,
  CATALOGUES,
  COUNTRIES,
  FABRICS,
  NAV_LINKS,
  PRIVATE_LABEL_PILLARS,
  PRODUCT_CATEGORIES,
} from "../data/siteData";
import {
  ArrowRight,
  BrandLogo,
  QuotePrefill,
  Reveal,
  WordHeading,
  downloadFile,
  generateCatalogueCsv,
  useScrollLock,
  useSite,
} from "./ui";

export function BuyerExperienceSection() {
  const { openCatalogue, prefillQuote } = useSite();
  const [activeTabId, setActiveTabId] = useState(CATALOGUES[0].id);
  const currentCatalogue =
    CATALOGUES.find((c) => c.id === activeTabId) || CATALOGUES[0];

  const handleRowQuote = (p: (typeof currentCatalogue.products)[0]) => {
    prefillQuote({
      category: currentCatalogue.category,
      reference: p.ref,
      fabric: `${p.fabric} (${p.gsm})`,
      requirements: `${p.name} (${p.ref}) — Sizes: ${p.sizes}. Decoration: ${p.printing}; ${p.embroidery}. Customisation: ${p.options.join(", ")}.`,
    });
    document.getElementById("quote")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  return (
    <section
      id="buyers"
      aria-labelledby="buyers-title"
      className="bg-ink py-28 text-bone md:py-40"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <WordHeading
          id="buyers-title"
          text={"BUILT FOR THE\n*WAY YOU BUY.*"}
          className="text-[clamp(3rem,8.5vw,8rem)] leading-[0.92]"
        />

        <div className="mt-20 grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <h3 className="font-display text-4xl leading-tight">
              Request for quotation,{" "}
              <span className="italic text-brass">step by step.</span>
            </h3>
            <p className="mt-4 text-[15px] leading-relaxed text-bone/65">
              A structured procurement path from initial technical brief to international dispatch, engineered for B2B buyers, teamwear managers, and private-label sourcing teams.
            </p>
            <a
              href="#quote"
              className="group mt-8 inline-flex items-center gap-3 border-b border-brass pb-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-brass"
            >
              <span>Start your enquiry</span>
              <ArrowRight className="transition-transform group-hover:translate-x-1" />
            </a>
          </Reveal>

          <ol className="lg:col-span-8">
            {BUYER_STEPS.map((st, idx) => (
              <Reveal
                key={st.t}
                as="li"
                delay={idx * 80}
                className="grid grid-cols-[56px_1fr] gap-4 border-t border-bone/15 py-6 md:grid-cols-[80px_1fr_1.3fr] md:gap-8"
              >
                <span className="font-display text-4xl italic text-brass">
                  0{idx + 1}
                </span>
                <h4 className="font-display text-2xl leading-tight md:text-3xl">
                  {st.t}
                </h4>
                <p className="col-start-2 text-sm leading-relaxed text-bone/65 md:col-start-auto">
                  {st.d}
                </p>
              </Reveal>
            ))}
          </ol>
        </div>

        <div className="mt-28 grid gap-px bg-bone/10 md:grid-cols-3">
          {PRIVATE_LABEL_PILLARS.map((item, idx) => (
            <Reveal
              key={item.t}
              delay={idx * 100}
              className="bg-ink p-8 md:p-10"
            >
              <span className="eyebrow text-[10px] text-brass">
                Private Label · 0{idx + 1}
              </span>
              <h3 className="mt-6 font-display text-3xl leading-tight">
                {item.t}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-bone/65">
                {item.d}
              </p>
            </Reveal>
          ))}
        </div>

        <div className="mt-24 grid gap-16 xl:gap-20 lg:grid-cols-12 lg:items-start">
          {/* Product Specifications Table */}
          <div className="lg:col-span-8">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-bone/15 pb-6">
                <div>
                  <h3 className="font-display text-4xl leading-none">
                    Product specifications
                  </h3>
                  <p className="mt-2 text-sm text-bone/60">
                    Select a collection to inspect reference numbers, fabric compositions, GSM weights, sizing, and supported printing or embroidery options.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openCatalogue(currentCatalogue.id, 0)}
                    className="eyebrow border border-brass/60 px-3.5 py-2 text-[10px] text-brass transition-colors hover:bg-brass hover:text-ink"
                  >
                    Open {currentCatalogue.category} Flipbook →
                  </button>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Specification category"
                className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1"
              >
                {CATALOGUES.map((cat) => {
                  const selected = activeTabId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      role="tab"
                      id={`tab-${cat.id}`}
                      aria-selected={selected}
                      aria-controls="spec-panel"
                      type="button"
                      onClick={() => setActiveTabId(cat.id)}
                      className={cn(
                        "eyebrow shrink-0 border px-4 py-2.5 text-[10px] transition-colors",
                        selected
                          ? "border-brass bg-brass text-ink"
                          : "border-bone/20 text-bone/70 hover:border-bone/50 hover:text-bone"
                      )}
                    >
                      <span className="mr-1.5 opacity-60">{cat.no}</span>
                      {cat.category}
                    </button>
                  );
                })}
              </div>
            </Reveal>

            <div
              id="spec-panel"
              role="tabpanel"
              aria-labelledby={`tab-${activeTabId}`}
              className="mt-6 overflow-x-auto border border-bone/12 bg-[#171715]"
            >
              <table className="w-full min-w-[740px] text-left text-sm">
                <caption className="sr-only">
                  Specifications for {currentCatalogue.category}
                </caption>
                <thead>
                  <tr className="eyebrow border-b border-bone/15 bg-bone/[0.02] text-[9.5px] text-bone/55">
                    <th className="w-[115px] px-4 py-3.5 font-normal">
                      Reference
                    </th>
                    <th className="w-[195px] py-3.5 pr-4 font-normal">Style</th>
                    <th className="w-[165px] py-3.5 pr-4 font-normal">
                      Material & GSM
                    </th>
                    <th className="w-[130px] py-3.5 pr-4 font-normal">
                      Sizes & Fit
                    </th>
                    <th className="py-3.5 pr-4 font-normal">
                      Print · Embroidery · Custom
                    </th>
                    <th className="w-[80px] py-3.5 pr-4 text-right font-normal">
                      Enquire
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-bone/10">
                  {currentCatalogue.products.map((p) => (
                    <tr
                      key={p.ref}
                      className="align-top transition-colors hover:bg-bone/[0.03]"
                    >
                      <td className="px-4 py-4 font-mono text-xs text-brass whitespace-nowrap">
                        {p.ref}
                      </td>
                      <td className="py-4 pr-4">
                        <div className="font-display text-xl leading-tight text-bone">
                          {p.name}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-bone/55">
                          {p.desc}
                        </p>
                      </td>
                      <td className="py-4 pr-4 text-xs text-bone/80">
                        <div className="font-medium text-bone">{p.fabric}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-bone/55">
                          {p.gsm}
                        </div>
                      </td>
                      <td className="py-4 pr-4 text-xs text-bone/75">
                        <div className="font-mono text-[11px]">{p.sizes}</div>
                        <div className="mt-0.5 text-[11px] text-bone/50">
                          Regular · Slim · Athletic
                        </div>
                      </td>
                      <td className="py-4 pr-4">
                        <div className="text-[11px] text-bone/70">
                          {p.printing} · {p.embroidery}
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {p.options.map((opt) => (
                            <span
                              key={opt}
                              className="border border-bone/15 bg-bone/[0.03] px-2 py-0.5 text-[10.5px] leading-none text-bone/75"
                            >
                              {opt}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 pr-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleRowQuote(p)}
                          className="border border-bone/25 px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-bone/80 transition-colors hover:border-brass hover:bg-brass hover:text-ink"
                        >
                          Quote
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Catalogues Access */}
          <Reveal className="lg:col-span-4" delay={100}>
            <div className="border border-bone/12 bg-[#171715] p-7 md:p-9 lg:ml-2">
              <h3 className="font-display text-4xl leading-none">Catalogues</h3>
              <p className="mt-3 text-sm leading-relaxed text-bone/60">
                Open any volume in the interactive 3D flipbook viewer or download a structured CSV specification sheet for your procurement team.
              </p>

              <ul className="mt-8 divide-y divide-bone/12 border-y border-bone/15">
                {CATALOGUES.map((cat) => (
                  <li
                    key={cat.id}
                    className="flex items-center justify-between gap-3 py-4"
                  >
                    <div className="min-w-0">
                      <div className="eyebrow text-[9.5px] text-brass">
                        {cat.no} · {cat.year} · {cat.products.length} styles
                      </div>
                      <div className="mt-0.5 truncate font-display text-2xl leading-tight">
                        {cat.subtitle}
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => openCatalogue(cat.id, 0)}
                        className="eyebrow border border-bone/30 px-3 py-2 text-[9.5px] transition-colors hover:border-brass hover:bg-brass hover:text-ink"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadFile(
                            `${BRAND.short.toLowerCase()}-${cat.id}-${cat.year}-specifications.csv`,
                            generateCatalogueCsv(cat)
                          )
                        }
                        aria-label={`Download ${cat.subtitle} specifications as CSV`}
                        className="eyebrow border border-bone/30 px-3 py-2 text-[9.5px] transition-colors hover:border-brass hover:text-brass"
                      >
                        CSV ↓
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

interface QuoteFormState {
  name: string;
  company: string;
  email: string;
  country: string;
  category: string;
  reference: string;
  quantity: string;
  fabric: string;
  requirements: string;
  message: string;
}

const INITIAL_QUOTE: QuoteFormState = {
  name: "",
  company: "",
  email: "",
  country: "",
  category: "",
  reference: "",
  quantity: "",
  fabric: "",
  requirements: "",
  message: "",
};

function validateQuoteForm(f: QuoteFormState) {
  const errs: Partial<Record<keyof QuoteFormState, string>> = {};
  if (f.name.trim().length < 2) {
    errs.name = "Please enter your full name.";
  }
  if (!f.company.trim()) {
    errs.company = "Please enter your company, club, or organisation name.";
  }
  if (!f.email.trim()) {
    errs.email = "Please enter your business email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) {
    errs.email = "Enter a valid email address, e.g. buyer@company.com.";
  }
  if (!f.country) {
    errs.country = "Please select your destination country.";
  }
  if (!f.category) {
    errs.category = "Please choose a product category.";
  }
  const qty = Number(f.quantity);
  if (!f.quantity.trim()) {
    errs.quantity = "Please enter your estimated order quantity.";
  } else if (!Number.isInteger(qty) || qty < 1) {
    errs.quantity = "Enter a valid whole number of 1 or more.";
  }
  if (f.requirements.trim().length < 10) {
    errs.requirements =
      "Please share a few details (at least 10 characters) regarding your customisation requirements.";
  }
  if (f.message.length > 1500) {
    errs.message = "Please keep additional notes under 1,500 characters.";
  }
  return errs;
}

function FormField({
  id,
  label,
  hint,
  error,
  required,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow block text-[10px] text-ink/75">
        {label}{" "}
        {required && (
          <span aria-hidden="true" className="text-brass-deep">
            *
          </span>
        )}
      </label>
      {children}
      <p
        id={`${id}-msg`}
        className={cn(
          "mt-2 min-h-[1.25rem] text-xs",
          error ? "text-[#a33a2c]" : "text-ink/50"
        )}
        role={error ? "alert" : undefined}
      >
        {error || hint}
      </p>
    </div>
  );
}

export function RequestQuoteSection({
  prefill,
}: {
  prefill: QuotePrefill | null;
}) {
  const [form, setForm] = useState<QuoteFormState>(INITIAL_QUOTE);
  const [touched, setTouched] = useState<
    Partial<Record<keyof QuoteFormState, boolean>>
  >({});
  const [submittedAttempt, setSubmittedAttempt] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [rfqCode, setRfqCode] = useState("");
  const [wasPrefilled, setWasPrefilled] = useState(false);
  const [copied, setCopied] = useState(false);

  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefill) {
      setForm((prev) => ({
        ...prev,
        category: prefill.category ?? prev.category,
        reference: prefill.reference ?? prev.reference,
        fabric: prefill.fabric ?? prev.fabric,
        requirements: prefill.requirements ?? prev.requirements,
      }));
      setWasPrefilled(true);
      setStatus("idle");
    }
  }, [prefill]);

  const errors = validateQuoteForm(form);
  const getFieldError = (field: keyof QuoteFormState) =>
    touched[field] || submittedAttempt ? errors[field] : undefined;

  const updateField =
    (field: keyof QuoteFormState) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >
    ) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const blurField = (field: keyof QuoteFormState) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const ariaProps = (field: keyof QuoteFormState) => ({
    "aria-invalid": getFieldError(field) ? true : undefined,
    "aria-describedby": `${field}-msg`,
  });

  const buildBriefText = () =>
    [
      `${BRAND.name} — Request for Quotation (${rfqCode})`,
      "",
      `Full Name: ${form.name}`,
      `Company Name: ${form.company}`,
      `Business Email: ${form.email}`,
      `Country: ${form.country}`,
      `Product Category: ${form.category}`,
      `Product Reference: ${form.reference || "Not specified"}`,
      `Estimated Order Quantity: ${form.quantity} units`,
      `Fabric Preferences: ${form.fabric || "Standard category recommendation"}`,
      "",
      "Customisation Requirements:",
      form.requirements,
      "",
      "Additional Message:",
      form.message || "—",
    ].join("\n");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedAttempt(true);
    if (Object.keys(errors).length > 0) {
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }

    const code = `RFQ-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    setRfqCode(code);
    setStatus("loading");

    try {
      const endpoint = (import.meta as any).env?.VITE_QUOTE_ENDPOINT;
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ referenceCode: code, ...form }),
        });
        if (!res.ok) throw new Error(String(res.status));
      } else {
        await new Promise((r) => setTimeout(r, 550));
      }
      setStatus("success");
      requestAnimationFrame(() => successRef.current?.focus());
    } catch {
      setStatus("error");
    }
  };

  const resetForm = () => {
    setForm(INITIAL_QUOTE);
    setTouched({});
    setSubmittedAttempt(false);
    setStatus("idle");
    setWasPrefilled(false);
  };

  const errorEntries = Object.entries(errors);
  const allCategories = [
    ...PRODUCT_CATEGORIES,
    "Multiple / Mixed Categories",
  ];

  const fabricOptions = [
    "Manufacturer recommendation per style",
    ...Object.values(FABRICS).map((f) => `${f.name} (${f.gsm})`),
    "Double-knit polyester tricot (245 GSM)",
    "Lightweight ripstop shell (125 GSM)",
    "Custom tech-pack specification",
  ];

  return (
    <section
      id="quote"
      aria-labelledby="quote-title"
      className="bg-paper py-28 text-ink md:py-40"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <WordHeading
                id="quote-title"
                text={"Start the\n*conversation.*"}
                accentClass="text-brass-deep"
                className="text-[clamp(3rem,7.5vw,7rem)] leading-[0.92]"
              />
              <Reveal delay={150}>
                <p className="mt-8 max-w-md text-[15px] leading-relaxed text-ink/70">
                  Share your product categories, reference numbers, target quantities, fabric preferences, and branding requirements. Our B2B merchandising desk will respond with a tailored quotation and pre-production sampling options.
                </p>

                <dl className="mt-12 space-y-6 border-t border-ink/15 pt-8 text-sm">
                  <div>
                    <dt className="eyebrow text-[10px] text-brass-deep">
                      Direct Email
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={`mailto:${BRAND.email}`}
                        className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
                      >
                        {BRAND.email}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="eyebrow text-[10px] text-brass-deep">
                      Telephone
                    </dt>
                    <dd className="mt-1">{BRAND.phone}</dd>
                  </div>
                  <div>
                    <dt className="eyebrow text-[10px] text-brass-deep">
                      Programme Scope
                    </dt>
                    <dd className="mt-1 text-ink/70">
                      Bespoke Teamwear · Private-Label Production · Pre-Production Sampling · Wholesale Programmes
                    </dd>
                  </div>
                </dl>
              </Reveal>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative bg-bone p-6 md:p-12">
              {status === "success" ? (
                <div
                  ref={successRef}
                  tabIndex={-1}
                  className="animate-[fadeUp_.75s_var(--ease)_both] outline-none"
                  role="status"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-brass-deep text-brass-deep">
                    ✓
                  </div>
                  <p className="eyebrow mt-6 text-[10px] text-brass-deep">
                    Quotation Reference · {rfqCode}
                  </p>
                  <h3 className="mt-2 font-display text-5xl leading-none">
                    Your quotation brief is ready.
                  </h3>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/75">
                    Thank you, <strong className="font-semibold">{form.name}</strong>. Your specification brief for{" "}
                    <strong className="font-semibold">{form.company}</strong> has been compiled under reference{" "}
                    <span className="font-mono text-xs">{rfqCode}</span>. You can dispatch it directly via your email client, copy the specification, or download a copy for your procurement records.
                  </p>

                  <pre className="mt-6 max-h-56 overflow-auto whitespace-pre-wrap bg-paper p-4 font-mono text-[11.5px] leading-relaxed text-ink/80">
                    {buildBriefText()}
                  </pre>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={`mailto:${BRAND.email}?subject=${encodeURIComponent(`Request for Quotation — ${form.company} (${rfqCode})`)}&body=${encodeURIComponent(buildBriefText())}`}
                      className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-bone transition-colors hover:bg-brass-deep"
                    >
                      Dispatch via Email Client
                    </a>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(buildBriefText());
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        } catch {
                          // ignore clipboard errors
                        }
                      }}
                      className="border border-ink/30 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] hover:border-ink"
                    >
                      {copied ? "Copied ✓" : "Copy Brief"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadFile(
                          `${rfqCode}.txt`,
                          buildBriefText(),
                          "text/plain;charset=utf-8"
                        )
                      }
                      className="border border-ink/30 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] hover:border-ink"
                    >
                      Download .txt
                    </button>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/60 underline underline-offset-4 hover:text-ink"
                    >
                      New Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  aria-busy={status === "loading"}
                >
                  {wasPrefilled && (
                    <p
                      className="mb-8 border-l-2 border-brass-deep bg-paper px-4 py-3 text-sm text-ink/80"
                      role="status"
                    >
                      Product category, reference, and specification details have been pre-filled from your selection. You can refine any field below.
                    </p>
                  )}

                  {submittedAttempt && errorEntries.length > 0 && (
                    <div
                      ref={errorSummaryRef}
                      tabIndex={-1}
                      role="alert"
                      className="mb-8 border border-[#a33a2c]/50 bg-[#a33a2c]/5 p-4 text-sm outline-none"
                    >
                      <p className="font-semibold text-[#a33a2c]">
                        Please review{" "}
                        {errorEntries.length === 1
                          ? "1 field"
                          : `${errorEntries.length} fields`}
                        :
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-ink/80">
                        {errorEntries.map(([key, msg]) => (
                          <li key={key}>
                            <a className="underline" href={`#${key}`}>
                              {msg}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="grid gap-x-8 gap-y-2 md:grid-cols-2">
                    <FormField
                      id="name"
                      label="Full Name"
                      required
                      error={getFieldError("name")}
                      hint="Primary buyer or project contact"
                    >
                      <input
                        id="name"
                        name="name"
                        autoComplete="name"
                        className="field"
                        value={form.name}
                        onChange={updateField("name")}
                        onBlur={blurField("name")}
                        placeholder="Alex Mercer"
                        {...ariaProps("name")}
                      />
                    </FormField>

                    <FormField
                      id="company"
                      label="Company Name"
                      required
                      error={getFieldError("company")}
                      hint="Club, brand, wholesaler, or distributor"
                    >
                      <input
                        id="company"
                        name="company"
                        autoComplete="organization"
                        className="field"
                        value={form.company}
                        onChange={updateField("company")}
                        onBlur={blurField("company")}
                        placeholder="Northstar Athletics Ltd."
                        {...ariaProps("company")}
                      />
                    </FormField>

                    <FormField
                      id="email"
                      label="Business Email"
                      required
                      error={getFieldError("email")}
                      hint="Where we should send your quotation"
                    >
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        className="field"
                        value={form.email}
                        onChange={updateField("email")}
                        onBlur={blurField("email")}
                        placeholder="procurement@company.com"
                        {...ariaProps("email")}
                      />
                    </FormField>

                    <FormField
                      id="country"
                      label="Country"
                      required
                      error={getFieldError("country")}
                      hint="Destination country for delivery"
                    >
                      <select
                        id="country"
                        name="country"
                        autoComplete="country-name"
                        className="field"
                        value={form.country}
                        onChange={updateField("country")}
                        onBlur={blurField("country")}
                        {...ariaProps("country")}
                      >
                        <option value="">Select country…</option>
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </FormField>

                    <FormField
                      id="category"
                      label="Product Category"
                      required
                      error={getFieldError("category")}
                      hint="Primary garment category"
                    >
                      <select
                        id="category"
                        name="category"
                        className="field"
                        value={form.category}
                        onChange={updateField("category")}
                        onBlur={blurField("category")}
                        {...ariaProps("category")}
                      >
                        <option value="">Select category…</option>
                        {allCategories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </FormField>

                    <FormField
                      id="reference"
                      label="Product Reference"
                      error={getFieldError("reference")}
                      hint="e.g. MAW-FB-101 or Studio Config ID"
                    >
                      <input
                        id="reference"
                        name="reference"
                        className="field font-mono text-sm"
                        value={form.reference}
                        onChange={updateField("reference")}
                        onBlur={blurField("reference")}
                        placeholder="MAW-FB-101 (Optional)"
                        {...ariaProps("reference")}
                      />
                    </FormField>

                    <FormField
                      id="quantity"
                      label="Estimated Order Quantity"
                      required
                      error={getFieldError("quantity")}
                      hint="Total units across sizes"
                    >
                      <input
                        id="quantity"
                        name="quantity"
                        type="number"
                        min={1}
                        step={1}
                        inputMode="numeric"
                        placeholder="e.g. 250"
                        className="field"
                        value={form.quantity}
                        onChange={updateField("quantity")}
                        onBlur={blurField("quantity")}
                        {...ariaProps("quantity")}
                      />
                    </FormField>

                    <FormField
                      id="fabric"
                      label="Fabric Preferences"
                      error={getFieldError("fabric")}
                      hint="Preferred knit, woven, or GSM weight"
                    >
                      <select
                        id="fabric"
                        name="fabric"
                        className="field"
                        value={form.fabric}
                        onChange={updateField("fabric")}
                        onBlur={blurField("fabric")}
                        {...ariaProps("fabric")}
                      >
                        <option value="">Select fabric preference…</option>
                        {fabricOptions.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </FormField>
                  </div>

                  <div className="mt-2 space-y-2">
                    <FormField
                      id="requirements"
                      label="Customization Requirements"
                      required
                      error={getFieldError("requirements")}
                      hint="Sublimation, embroidery, screen print, labels, colourways, size breakdown…"
                    >
                      <textarea
                        id="requirements"
                        name="requirements"
                        rows={4}
                        className="field resize-y"
                        value={form.requirements}
                        onChange={updateField("requirements")}
                        onBlur={blurField("requirements")}
                        placeholder="Describe your panel colours, crest embroidery or printing methods, neck labels, and target size breakdown…"
                        {...ariaProps("requirements")}
                      />
                    </FormField>

                    <FormField
                      id="message"
                      label="Additional Message"
                      error={getFieldError("message")}
                      hint="Target delivery window, sampling requirements, or shipping terms — optional"
                    >
                      <textarea
                        id="message"
                        name="message"
                        rows={3}
                        className="field resize-y"
                        value={form.message}
                        onChange={updateField("message")}
                        onBlur={blurField("message")}
                        placeholder="Share target delivery dates or additional programme details…"
                        {...ariaProps("message")}
                      />
                    </FormField>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-6">
                    <p className="max-w-xs text-xs leading-relaxed text-ink/60">
                      * Required fields for B2B quotation preparation.
                    </p>
                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="group inline-flex min-w-[230px] items-center justify-center gap-3 bg-ink px-8 py-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-bone transition-colors hover:bg-brass-deep disabled:opacity-60"
                    >
                      <span>
                        {status === "loading"
                          ? "Preparing Quotation…"
                          : "Request a Quote"}
                      </span>
                      <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FooterSection() {
  const { openCatalogue } = useSite();
  const [legalDoc, setLegalDoc] = useState<"privacy" | "terms" | null>(null);

  useScrollLock(!!legalDoc);

  useEffect(() => {
    if (!legalDoc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLegalDoc(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [legalDoc]);

  const scrollToTop = () =>
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });

  return (
    <footer className="relative overflow-hidden bg-ink pt-24 text-bone">
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <div className="grid gap-14 border-b border-bone/15 pb-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandLogo />
            <p className="mt-6 max-w-sm font-display text-3xl leading-tight">
              Engineered for{" "}
              <span className="italic text-brass">the game.</span>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-bone/60">
              Precision-crafted sportswear, custom teamwear, and private-label athletic apparel manufactured to international B2B specifications.
            </p>
            <a
              href="#quote"
              className="mt-8 inline-flex border border-brass px-6 py-3.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-brass transition-colors hover:bg-brass hover:text-ink"
            >
              Request a Quote
            </a>
          </div>

          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8"
          >
            <div>
              <div className="eyebrow text-[10px] text-brass">Navigation</div>
              <ul className="mt-5 space-y-2.5 text-sm text-bone/70">
                {NAV_LINKS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="transition-colors hover:text-bone"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="eyebrow text-[10px] text-brass">
                Product Categories
              </div>
              <ul className="mt-5 space-y-2.5 text-sm text-bone/70">
                {PRODUCT_CATEGORIES.slice(0, 8).map((cat) => (
                  <li key={cat}>
                    <a
                      href="#products"
                      className="transition-colors hover:text-bone"
                    >
                      {cat}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="eyebrow text-[10px] text-brass">
                Manufacturing
              </div>
              <ul className="mt-5 space-y-2.5 text-sm text-bone/70">
                {CAPABILITIES.slice(0, 7).map((cap) => (
                  <li key={cap.title}>
                    <a
                      href="#capabilities"
                      className="transition-colors hover:text-bone"
                    >
                      {cap.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="eyebrow text-[10px] text-brass">
                Catalogues & Contact
              </div>
              <ul className="mt-5 space-y-2.5 text-sm text-bone/70">
                {CATALOGUES.slice(0, 4).map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => openCatalogue(c.id, 0)}
                      className="text-left transition-colors hover:text-bone"
                    >
                      {c.subtitle}
                    </button>
                  </li>
                ))}
              </ul>

              <dl className="mt-6 space-y-2 border-t border-bone/10 pt-4 text-xs text-bone/60">
                <div>
                  <dt className="sr-only">Email</dt>
                  <dd>
                    <a
                      href={`mailto:${BRAND.email}`}
                      className="hover:text-bone"
                    >
                      {BRAND.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="sr-only">Phone</dt>
                  <dd>{BRAND.phone}</dd>
                </div>
                <div>
                  <dt className="sr-only">Division</dt>
                  <dd>{BRAND.address}</dd>
                </div>
              </dl>
            </div>
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-8 text-xs text-bone/45">
          <div className="flex flex-wrap items-center gap-6">
            <p>
              © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
            </p>
            <button
              type="button"
              onClick={() => setLegalDoc("privacy")}
              className="underline decoration-bone/25 underline-offset-4 transition-colors hover:text-bone"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalDoc("terms")}
              className="underline decoration-bone/25 underline-offset-4 transition-colors hover:text-bone"
            >
              Terms and Conditions
            </button>
          </div>
          <button
            type="button"
            onClick={scrollToTop}
            className="eyebrow flex items-center gap-2 text-[10px] text-bone/65 transition-colors hover:text-brass"
          >
            <span>Back to top</span>
            <span
              className="inline-flex h-7 w-7 items-center justify-center border border-bone/25"
              aria-hidden="true"
            >
              ↑
            </span>
          </button>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden whitespace-nowrap text-center font-display text-[17vw] leading-[0.8] tracking-[0.04em] text-bone/[0.05]"
      >
        {BRAND.short}
      </div>

      {legalDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-[230] flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLegalDoc(null);
          }}
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto border border-bone/15 bg-charcoal p-6 text-bone shadow-2xl md:p-10">
            <div className="flex items-start justify-between gap-4 border-b border-bone/15 pb-4">
              <div>
                <p className="eyebrow text-[10px] text-brass">{BRAND.name}</p>
                <h3
                  id="legal-modal-title"
                  className="mt-1 font-display text-3xl md:text-4xl"
                >
                  {legalDoc === "privacy"
                    ? "Privacy Policy"
                    : "Terms and Conditions"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                aria-label="Close document"
                className="flex h-9 w-9 items-center justify-center border border-bone/20 text-bone hover:border-brass hover:text-brass"
              >
                ✕
              </button>
            </div>

            {legalDoc === "privacy" ? (
              <div className="mt-6 space-y-4 text-sm leading-relaxed text-bone/75">
                <p>
                  <strong>1. B2B Enquiry Information:</strong> When you submit a Request for Quotation or customisation specification, we collect the business contact details you provide — including full name, company name, business email, destination country, and garment specifications — solely for preparing commercial quotations and pre-production sampling schedules.
                </p>
                <p>
                  <strong>2. Uploaded Artwork & Logos:</strong> Team crests, logos, and custom artwork uploaded within the 360° Product Customization Studio are processed locally within your browser session to generate your live garment preview and are never shared with third parties.
                </p>
                <p>
                  <strong>3. Data Security & Retention:</strong> All commercial correspondence and technical packs are handled in accordance with international B2B confidentiality standards. To request access, correction, or deletion of your procurement records, contact{" "}
                  <span className="font-mono text-xs text-brass">
                    {BRAND.email}
                  </span>
                  .
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4 text-sm leading-relaxed text-bone/75">
                <p>
                  <strong>1. B2B Manufacturing Scope:</strong> Meridian Athletic Works operates strictly as a business-to-business manufacturer for sports clubs, federations, private-label brands, wholesalers, and distributors. All garments are manufactured to order based on approved specifications.
                </p>
                <p>
                  <strong>2. Sampling & Sign-Off:</strong> Bulk production commences only after written buyer approval of the technical specification sheet, graded measurement chart, and pre-production prototype sample or strike-off.
                </p>
                <p>
                  <strong>3. Intellectual Property:</strong> Custom logos, club crests, and proprietary tech packs supplied by the buyer remain the exclusive property of the buyer.
                </p>
                <p>
                  <strong>4. Quotations & Lead Times:</strong> Minimum order quantities (MOQs), unit pricing, and production lead times are confirmed per project in your formal commercial quotation.
                </p>
              </div>
            )}

            <div className="mt-8 border-t border-bone/15 pt-4 text-right">
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                className="bg-brass px-6 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink hover:bg-bone"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}

export function BackToTopButton() {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const total =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(total > 0 ? Math.min(1, window.scrollY / total) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const visible = scrollProgress > 0.06;
  const circum = 2 * Math.PI * 22;

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        })
      }
      className={cn(
        "fixed bottom-5 right-5 z-[80] flex h-14 w-14 items-center justify-center rounded-full bg-ink/85 text-bone backdrop-blur transition-all duration-500 hover:text-brass md:bottom-8 md:right-8",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-6 opacity-0"
      )}
      tabIndex={visible ? 0 : -1}
    >
      <svg
        viewBox="0 0 48 48"
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="24"
          cy="24"
          r="22"
          fill="none"
          stroke="rgba(242,238,230,.18)"
          strokeWidth="1.5"
        />
        <circle
          cx="24"
          cy="24"
          r="22"
          fill="none"
          stroke="#b3a077"
          strokeWidth="1.5"
          strokeDasharray={circum}
          strokeDashoffset={circum * (1 - scrollProgress)}
        />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <path
          d="M12 19V5M6 11l6-6 6 6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
