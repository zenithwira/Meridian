import React, { useEffect, useRef, useState } from "react";
import { cn } from "../utils/cn";
import {
  CAPABILITIES,
  CHART_PALETTE,
  MONTHLY_INDEX,
  MONTHS,
  PROCESS_STAGES,
  PROGRAMME_MIX,
  QUALITY_DETAILS,
  STATS_COUNTERS,
  WORKFLOW_STAGES,
  pexelsUrl,
} from "../data/siteData";
import {
  Reveal,
  SmartImage,
  WordHeading,
  useCountUp,
  useInView,
  useReducedMotion,
} from "./ui";

export function CapabilitiesSection({
  externalCapabilitySelection,
}: {
  externalCapabilitySelection?: { title: string; n: number } | null;
} = {}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const [parallaxY, setParallaxY] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!externalCapabilitySelection) return;
    const idx = CAPABILITIES.findIndex(
      (c) => c.title === externalCapabilitySelection.title
    );
    if (idx >= 0) setActiveIdx(idx);
  }, [externalCapabilitySelection]);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return;
      const ratio =
        (rect.top + rect.height / 2 - window.innerHeight / 2) /
        window.innerHeight;
      setParallaxY(Math.max(-1, Math.min(1, ratio)) * 34);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reduced]);

  const current = CAPABILITIES[activeIdx];

  return (
    <section
      id="capabilities"
      aria-labelledby="cap-title"
      className="relative bg-paper py-28 text-ink md:py-40"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <WordHeading
          id="cap-title"
          text={"One roof. Nine disciplines\nto *make it yours.*"}
          accentClass="text-brass-deep"
          className="max-w-5xl text-[clamp(2.6rem,6.8vw,6.6rem)] leading-[0.95]"
        />

        <div className="mt-20 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ul role="list" className="border-t border-ink/15">
              {CAPABILITIES.map((item, idx) => {
                const isActive = activeIdx === idx;
                return (
                  <li key={item.title} className="border-b border-ink/15">
                    <button
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      onMouseEnter={() =>
                        window.matchMedia("(hover:hover)").matches &&
                        setActiveIdx(idx)
                      }
                      onFocus={() => setActiveIdx(idx)}
                      aria-expanded={isActive}
                      className="group flex w-full items-baseline gap-5 py-4 text-left"
                    >
                      <span
                        className={cn(
                          "font-display text-[clamp(1.55rem,2.6vw,2.35rem)] leading-none transition-all duration-500",
                          isActive
                            ? "translate-x-2 text-ink"
                            : "text-ink/45 group-hover:text-ink/80"
                        )}
                      >
                        {item.title}
                      </span>
                    </button>

                    <div
                      className="grid transition-[grid-template-rows] duration-700 lg:hidden"
                      style={{
                        gridTemplateRows: isActive ? "1fr" : "0fr",
                        transitionTimingFunction: "var(--ease)",
                      }}
                    >
                      <div className="overflow-hidden">
                        <div className="pb-6">
                          <div className="aspect-[4/3] overflow-hidden bg-sand">
                            <SmartImage
                              src={pexelsUrl(item.main, 800, 600)}
                              alt={`${item.title} at Meridian Athletic Works`}
                            />
                          </div>
                          <p className="mt-4 text-[15px] leading-relaxed text-ink/70">
                            {item.text}
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <p
              className="mt-10 hidden max-w-md text-[15px] leading-relaxed text-ink/75 lg:block"
              aria-live="polite"
            >
              {current.text}
            </p>
          </div>

          <div
            ref={stageRef}
            className="relative hidden lg:col-span-7 lg:block"
          >
            <div className="relative ml-auto aspect-[5/6] w-[82%] overflow-hidden bg-sand">
              {CAPABILITIES.map((item, idx) => (
                <SmartImage
                  key={item.title}
                  src={pexelsUrl(item.main, 1000, 1200)}
                  alt={
                    activeIdx === idx
                      ? `${item.title} at Meridian Athletic Works`
                      : ""
                  }
                  className={cn(
                    "absolute inset-0 transition-all duration-[1100ms]",
                    activeIdx === idx
                      ? "scale-100 opacity-100"
                      : "scale-110 opacity-0"
                  )}
                  style={{
                    transitionTimingFunction: "var(--ease)",
                    objectPosition: "50% 75%",
                  }}
                />
              ))}
            </div>

            <div
              className="absolute -left-2 bottom-[-4%] aspect-[4/3] w-[46%] overflow-hidden border-[10px] border-paper bg-sand"
              style={{ transform: `translateY(${-parallaxY}px)` }}
            >
              {CAPABILITIES.map((item, idx) => (
                <SmartImage
                  key={item.title}
                  src={pexelsUrl(item.detail, 700, 520)}
                  alt=""
                  className={cn(
                    "absolute inset-0 transition-opacity duration-[900ms]",
                    activeIdx === idx ? "opacity-100" : "opacity-0"
                  )}
                />
              ))}
            </div>

            <div
              className="absolute right-0 top-0 -translate-y-6 bg-ink px-5 py-4 text-bone"
              style={{ transform: `translateY(${parallaxY * 0.6 - 24}px)` }}
            >
              <div className="eyebrow text-brass">
                0{activeIdx + 1} / 0{CAPABILITIES.length}
              </div>
              <div className="mt-1 font-display text-2xl">{current.title}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CounterCard({
  value,
  suffix,
  label,
  index,
  active,
}: {
  value: number;
  suffix: string;
  label: string;
  index: number;
  active: boolean;
}) {
  const count = useCountUp(value, active, 2000 + index * 200);
  return (
    <div className="relative border-t border-bone/20 pt-6 md:pt-8">
      <div
        className="line-grow absolute inset-x-0 top-[-1px] h-px bg-brass"
        style={{ "--d": `${index * 150}ms` } as React.CSSProperties}
      />
      <div className="font-display text-[clamp(4.5rem,11vw,10.5rem)] leading-[0.9] tracking-[-0.03em] tabular-nums">
        <span aria-hidden="true">{String(count).padStart(2, "0")}</span>
        <span className="sr-only">{value}</span>
        {suffix && (
          <span className="text-brass" aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>
      <div className="eyebrow mt-5 text-bone/65">{label}</div>
    </div>
  );
}

export function AnimatedCountersSection() {
  const [ref, inView] = useInView({ margin: "0px 0px -20% 0px" });

  return (
    <section
      aria-label="Manufacturing architecture in numbers"
      className="relative bg-ink py-28 text-bone md:py-40"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <Reveal className="mb-16 flex flex-wrap items-end justify-between gap-6">
          <p className="max-w-md font-display text-3xl leading-tight md:text-4xl">
            A manufacturing partner,{" "}
            <span className="italic text-brass">in numbers.</span>
          </p>
        </Reveal>

        <div
          ref={ref}
          className="grid grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-4 lg:gap-x-10"
        >
          {STATS_COUNTERS.map((item, idx) => (
            <CounterCard
              key={item.label}
              {...item}
              index={idx}
              active={inView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ChartTooltip({
  tip,
  containerWidth,
}: {
  tip: { x: number; y: number; title: string; body: string } | null;
  containerWidth?: number;
}) {
  const left =
    tip && containerWidth
      ? Math.max(85, Math.min(containerWidth - 85, tip.x))
      : tip?.x ?? 0;

  return (
    <div
      role="status"
      className={cn(
        "pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap border border-brass/40 bg-ink px-3 py-2 text-xs shadow-xl transition-opacity duration-200",
        tip ? "opacity-100" : "opacity-0"
      )}
      style={{ left, top: Math.max(44, (tip?.y ?? 0) - 12) }}
    >
      {tip && (
        <>
          <div className="eyebrow text-[9.5px] text-brass">{tip.title}</div>
          <div className="mt-0.5 text-bone">{tip.body}</div>
        </>
      )}
    </div>
  );
}

function ChartCard({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "relative border border-bone/10 bg-[#1f1f1c] p-6 md:p-8",
        className
      )}
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <h3 className="font-display text-3xl leading-none text-bone">{title}</h3>
      </div>
      {children}
    </Reveal>
  );
}

function WorkflowChart() {
  const [ref, inView] = useInView();
  const [tip, setTip] = useState<{
    x: number;
    y: number;
    title: string;
    body: string;
  } | null>(null);

  const w = 700;
  const h = 280;
  const baseY = 215;
  const stepX = (w - 80) / (WORKFLOW_STAGES.length - 1);
  const points = WORKFLOW_STAGES.map((_, i) => ({
    x: 40 + i * stepX,
    y: baseY,
  }));

  const flowPath =
    `M${points[0].x} ${baseY} ` +
    points
      .slice(1)
      .map(
        (pt, i) =>
          `C ${points[i].x + stepX / 2} ${baseY - 18}, ${pt.x - stepX / 2} ${baseY + 18}, ${pt.x} ${baseY}`
      )
      .join(" ");

  const maxShare = Math.max(...WORKFLOW_STAGES.map((s) => s.share));
  const hostEl = ref.current as HTMLDivElement | null;

  return (
    <div ref={ref} className="relative">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full"
        role="img"
        aria-label="Production workflow chart showing relative allocation of lead time across six stages"
      >
        <path
          d={flowPath}
          fill="none"
          stroke="rgba(242,238,230,.18)"
          strokeWidth="1"
        />
        <path
          d={flowPath}
          fill="none"
          stroke="#b3a077"
          strokeWidth="1.5"
          className="flow-line"
          style={{
            opacity: inView ? 1 : 0,
            transition: "opacity 1s 0.6s",
          }}
        />
        {WORKFLOW_STAGES.map((s, idx) => {
          const barH = (s.share / maxShare) * 150;
          const x = points[idx].x;
          const showTip = () =>
            setTip({
              x: (x / w) * (hostEl?.clientWidth ?? w),
              y: ((baseY - barH) / h) * (hostEl?.clientHeight ?? h),
              title: s.name,
              body: `${s.share}% of production workflow schedule`,
            });

          return (
            <g
              key={s.name}
              tabIndex={0}
              role="img"
              aria-label={`${s.name}: ${s.share} percent of workflow schedule`}
              onPointerMove={showTip}
              onPointerLeave={() => setTip(null)}
              onFocus={showTip}
              onBlur={() => setTip(null)}
              className="cursor-pointer outline-none [&:focus-visible_rect]:stroke-bone"
            >
              <rect
                x={x - 22}
                y={20}
                width={44}
                height={baseY - 20}
                fill="transparent"
              />
              <rect
                x={x - 15}
                y={baseY - barH}
                width={30}
                height={barH}
                fill={CHART_PALETTE[idx]}
                fillOpacity={0.85}
                stroke="transparent"
                style={{
                  transformOrigin: `${x}px ${baseY}px`,
                  transform: inView ? "scaleY(1)" : "scaleY(0)",
                  transition: `transform 1.2s var(--ease) ${idx * 120}ms`,
                }}
              />
              <circle
                cx={x}
                cy={baseY}
                r="5"
                fill="#1f1f1c"
                stroke="#b3a077"
                strokeWidth="1.5"
              />
              <text
                x={x}
                y={baseY + 50}
                textAnchor="middle"
                fill="#f2eee6"
                fillOpacity="0.5"
                fontSize="9"
                fontFamily="var(--font-mono)"
              >
                {s.name.split(" ")[0].toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
      <ChartTooltip tip={tip} containerWidth={hostEl?.clientWidth} />
    </div>
  );
}

function buildSmoothSpline(pts: { x: number; y: number }[]) {
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function OrderGrowthLineChart() {
  const [ref, inView] = useInView();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const w = 700;
  const h = 300;
  const padL = 36;
  const padR = 16;
  const padT = 24;
  const padB = 36;
  const maxVal = 120;

  const pts = MONTHLY_INDEX.map((val, idx) => ({
    x: padL + (idx * (w - padL - padR)) / (MONTHLY_INDEX.length - 1),
    y: padT + (1 - val / maxVal) * (h - padT - padB),
  }));

  const linePath = buildSmoothSpline(pts);
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${h - padB} L ${pts[0].x} ${h - padB} Z`;
  const hostEl = ref.current as HTMLDivElement | null;

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!hostEl) return;
    const rect = hostEl.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * w;
    let closest = 0;
    pts.forEach((pt, idx) => {
      if (Math.abs(pt.x - svgX) < Math.abs(pts[closest].x - svgX)) {
        closest = idx;
      }
    });
    setHoverIdx(closest);
  };

  const tip =
    hoverIdx === null
      ? null
      : {
          x: (pts[hoverIdx].x / w) * (hostEl?.clientWidth ?? w),
          y: (pts[hoverIdx].y / h) * (hostEl?.clientHeight ?? h),
          title: `${MONTHS[hoverIdx]} · Seasonal Index`,
          body: `Index ${MONTHLY_INDEX[hoverIdx]}`,
        };

  return (
    <div
      ref={ref}
      className="relative"
      onPointerMove={onPointerMove}
      onPointerLeave={() => setHoverIdx(null)}
    >
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full touch-pan-y"
        role="img"
        aria-label="Seasonal production index line graph across twelve months"
      >
        {[0, 30, 60, 90, 120].map((val) => {
          const y = padT + (1 - val / maxVal) * (h - padT - padB);
          return (
            <g key={val}>
              <line
                x1={padL}
                x2={w - padR}
                y1={y}
                y2={y}
                stroke="rgba(242,238,230,.08)"
              />
              <text
                x={padL - 8}
                y={y + 3}
                textAnchor="end"
                fontSize="9"
                fill="#f2eee6"
                fillOpacity="0.4"
                fontFamily="var(--font-mono)"
              >
                {val}
              </text>
            </g>
          );
        })}

        <path
          d={areaPath}
          fill="#b3a077"
          fillOpacity={inView ? 0.09 : 0}
          style={{ transition: "fill-opacity 1.5s 0.8s" }}
        />

        <path
          d={linePath}
          fill="none"
          stroke="#b3a077"
          strokeWidth="2"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={inView ? 0 : 1}
          style={{ transition: "stroke-dashoffset 2.2s var(--ease)" }}
        />

        {MONTHS.map((m, idx) => (
          <text
            key={m}
            x={pts[idx].x}
            y={h - 12}
            textAnchor="middle"
            fontSize="9"
            fill="#f2eee6"
            fillOpacity={hoverIdx === idx ? 0.9 : 0.4}
            fontFamily="var(--font-mono)"
          >
            {m}
          </text>
        ))}

        {hoverIdx !== null && (
          <line
            x1={pts[hoverIdx].x}
            x2={pts[hoverIdx].x}
            y1={padT}
            y2={h - padB}
            stroke="#b3a077"
            strokeOpacity="0.5"
            strokeDasharray="3 4"
          />
        )}

        {pts.map((pt, idx) => (
          <circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r={hoverIdx === idx ? 6 : 3.5}
            fill={hoverIdx === idx ? "#b3a077" : "#1f1f1c"}
            stroke="#b3a077"
            strokeWidth="1.5"
            tabIndex={0}
            role="img"
            aria-label={`${MONTHS[idx]}: seasonal index ${MONTHLY_INDEX[idx]}`}
            onFocus={() => setHoverIdx(idx)}
            onBlur={() => setHoverIdx(null)}
            className="outline-none transition-all duration-200 focus-visible:stroke-bone"
            style={{
              opacity: inView ? 1 : 0,
              transition: `opacity 0.5s ${1.2 + idx * 0.1}s, r 0.2s`,
            }}
          />
        ))}
      </svg>
      <ChartTooltip tip={tip} containerWidth={hostEl?.clientWidth} />
    </div>
  );
}

function CircularProcessChart() {
  const [ref, inView] = useInView();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const r = 84;
  const circum = 2 * Math.PI * r;
  const gap = 3;
  let accum = 0;

  const segments = WORKFLOW_STAGES.map((s, idx) => {
    const len = (s.share / 100) * circum - gap;
    const off = (accum / 100) * circum;
    accum += s.share;
    return { ...s, len, off, i: idx };
  });

  const activeStage = hoverIdx === null ? null : WORKFLOW_STAGES[hoverIdx];

  return (
    <div
      ref={ref}
      className="flex flex-col items-center gap-8 sm:flex-row sm:justify-between"
    >
      <div className="relative w-full max-w-[260px] shrink-0">
        <svg
          viewBox="0 0 220 220"
          className="w-full -rotate-90"
          role="img"
          aria-label="Circular chart of production stages by workflow allocation"
        >
          <circle
            cx="110"
            cy="110"
            r={r}
            fill="none"
            stroke="rgba(242,238,230,.06)"
            strokeWidth="26"
          />
          {segments.map((seg) => (
            <circle
              key={seg.name}
              cx="110"
              cy="110"
              r={r}
              fill="none"
              stroke={CHART_PALETTE[seg.i]}
              strokeWidth={hoverIdx === seg.i ? 32 : 26}
              strokeDasharray={`${inView ? seg.len : 0} ${circum}`}
              strokeDashoffset={-seg.off}
              strokeOpacity={hoverIdx === null || hoverIdx === seg.i ? 1 : 0.35}
              style={{
                transition: `stroke-dasharray 1.4s var(--ease) ${seg.i * 150}ms, stroke-width 0.3s, stroke-opacity 0.3s`,
              }}
              onPointerEnter={() => setHoverIdx(seg.i)}
              onPointerLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            />
          ))}
          <circle
            cx="110"
            cy="110"
            r="52"
            fill="none"
            stroke="rgba(242,238,230,.1)"
            strokeDasharray="2 6"
            className="origin-center animate-[spin_60s_linear_infinite]"
          />
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-5xl leading-none text-bone">
            {activeStage ? `${activeStage.share}%` : "6"}
          </span>
          <span className="eyebrow mt-2 max-w-[100px] text-[9px] text-bone/60">
            {activeStage ? activeStage.name : "Stages"}
          </span>
        </div>
      </div>

      <ul className="w-full space-y-1">
        {WORKFLOW_STAGES.map((s, idx) => (
          <li key={s.name}>
            <button
              type="button"
              onPointerEnter={() => setHoverIdx(idx)}
              onPointerLeave={() => setHoverIdx(null)}
              onFocus={() => setHoverIdx(idx)}
              onBlur={() => setHoverIdx(null)}
              className={cn(
                "flex w-full items-center gap-3 px-2 py-1.5 text-left text-sm transition-colors",
                hoverIdx === idx ? "bg-bone/10 text-bone" : "text-bone/65"
              )}
            >
              <span
                className="h-2.5 w-2.5 shrink-0"
                style={{ background: CHART_PALETTE[idx] }}
              />
              <span className="flex-1">{s.name}</span>
              <span className="font-mono text-xs text-bone/50">
                {s.share}%
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProgressRow({
  label,
  v,
  i,
  active,
}: {
  label: string;
  v: number;
  i: number;
  active: boolean;
}) {
  const count = useCountUp(v, active, 1800 + i * 200);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="text-bone/75">{label}</span>
        <span className="font-display text-3xl tabular-nums text-bone">
          {count}
          <span className="text-brass">%</span>
        </span>
      </div>
      <div
        className="mt-2 h-[3px] bg-bone/10"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={v}
        aria-label={label}
      >
        <div
          className="h-full bg-brass"
          style={{
            width: active ? `${v}%` : 0,
            transition: `width 1.8s var(--ease) ${i * 150}ms`,
          }}
        />
      </div>
    </div>
  );
}

function ProgrammeMixBars() {
  const [ref, inView] = useInView();
  return (
    <div ref={ref} className="space-y-7">
      {PROGRAMME_MIX.map((item, idx) => (
        <ProgressRow
          key={item.label}
          {...item}
          i={idx}
          active={inView}
        />
      ))}
    </div>
  );
}

export function DataVisualizationSection() {
  return (
    <section
      id="insights"
      aria-labelledby="dash-title"
      className="bg-charcoal py-28 text-bone md:py-40"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <WordHeading
              id="dash-title"
              text={"Production,\n*visualised.*"}
              className="text-[clamp(3rem,8.5vw,8rem)] leading-[0.92]"
            />
          </div>
          <Reveal className="lg:col-span-4" delay={150}>
            <p className="text-[15px] leading-relaxed text-bone/70">
              How lead-time allocation, stage composition, seasonal scheduling, and customisation disciplines are structured across B2B manufacturing programmes.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 lg:grid-cols-12">
          <ChartCard title="Production workflow" className="lg:col-span-7">
            <WorkflowChart />
          </ChartCard>
          <ChartCard title="Process composition" className="lg:col-span-5">
            <CircularProcessChart />
          </ChartCard>
          <ChartCard title="Seasonal scheduling index" className="lg:col-span-7">
            <OrderGrowthLineChart />
          </ChartCard>
          <ChartCard title="Programme mix" className="lg:col-span-5">
            <ProgrammeMixBars />
          </ChartCard>
        </div>
      </div>
    </section>
  );
}

function ProcessStageItem({
  s,
  i,
}: {
  s: { t: string; d: string; img: number };
  i: number;
}) {
  const [ref, inView] = useInView({ margin: "0px 0px -18% 0px" });
  const isOdd = i % 2 === 1;

  return (
    <li
      ref={ref}
      className={cn(
        "relative grid gap-6 pl-10 md:grid-cols-2 md:gap-20 md:pl-0",
        inView && "in"
      )}
    >
      <span
        className={cn(
          "absolute left-0 top-2 h-3 w-3 -translate-x-[5px] rounded-full border border-brass transition-all duration-700 md:left-1/2 md:-translate-x-1/2",
          inView ? "scale-100 bg-brass" : "scale-50 bg-ink"
        )}
        aria-hidden="true"
      />
      <div
        className={cn(
          "md:pt-0",
          isOdd ? "md:order-2 md:pl-10" : "md:pr-10 md:text-right"
        )}
      >
        <div className="rv" style={{ "--d": "100ms" } as React.CSSProperties}>
          <span className="font-display text-[5rem] italic leading-none text-brass/80 md:text-[7rem]">
            0{i + 1}
          </span>
          <h3 className="mt-2 font-display text-4xl leading-none text-bone md:text-5xl">
            {s.t}
          </h3>
          <p
            className={cn(
              "mt-5 max-w-md text-[15px] leading-relaxed text-bone/70",
              !isOdd && "md:ml-auto"
            )}
          >
            {s.d}
          </p>
        </div>
      </div>

      <div className={cn(isOdd ? "md:order-1 md:pr-10" : "md:pl-10")}>
        <div
          className="img-reveal aspect-[4/3] overflow-hidden bg-graphite"
          style={{ "--d": "150ms" } as React.CSSProperties}
        >
          <SmartImage
            src={pexelsUrl(s.img, 900, 675)}
            alt={`${s.t} stage of manufacturing`}
            className="[filter:saturate(.85)]"
          />
        </div>
      </div>
    </li>
  );
}

export function ManufacturingProcessSection() {
  const listRef = useRef<HTMLOListElement>(null);
  const [lineProgress, setLineProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = listRef.current?.getBoundingClientRect();
      if (!rect) return;
      const ratio = (window.innerHeight * 0.6 - rect.top) / rect.height;
      setLineProgress(Math.max(0, Math.min(1, ratio)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      id="process"
      aria-labelledby="process-title"
      className="bg-charcoal py-28 text-bone md:py-40"
    >
      <div className="mx-auto max-w-[1300px] px-5 md:px-10">
        <WordHeading
          id="process-title"
          text={"From brief\nto *boxed.*"}
          className="text-[clamp(3rem,9vw,8.5rem)] leading-[0.92]"
        />

        <ol
          ref={listRef}
          className="relative mt-24 space-y-24 md:mt-32 md:space-y-36"
        >
          <div
            className="absolute bottom-0 left-0 top-0 w-px bg-bone/15 md:left-1/2"
            aria-hidden="true"
          >
            <div
              className="w-px origin-top bg-brass"
              style={{ height: "100%", transform: `scaleY(${lineProgress})` }}
            />
          </div>
          {PROCESS_STAGES.map((stage, idx) => (
            <ProcessStageItem key={stage.t} s={stage} i={idx} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function QualityTile({
  d,
  i,
}: {
  d: { n: string; t: string; d: string; img: number; cls: string };
  i: number;
}) {
  const [ref, inView] = useInView({ margin: "0px 0px -10% 0px" });

  return (
    <figure
      ref={ref}
      className={cn("group relative overflow-hidden bg-ink", d.cls, inView && "in")}
    >
      <div
        className="img-reveal absolute inset-0"
        style={{ "--d": `${(i % 2) * 120}ms` } as React.CSSProperties}
      >
        <SmartImage
          src={pexelsUrl(d.img, 1100, 900)}
          alt={`Close-up detail: ${d.t.toLowerCase()}`}
          className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.07] [filter:saturate(.8)_contrast(1.05)]"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-transparent transition-opacity duration-500 group-hover:from-ink" />
      <figcaption className="absolute inset-x-0 bottom-0 p-6 text-bone md:p-8">
        <div className="eyebrow text-[10px] text-brass">{d.n}</div>
        <h3 className="mt-2 font-display text-3xl leading-none md:text-4xl">
          {d.t}
        </h3>
        <p className="mt-3 max-w-md translate-y-2 text-sm leading-relaxed text-bone/80 opacity-95 transition-all duration-500 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
          {d.d}
        </p>
      </figcaption>
    </figure>
  );
}

export function CertificationsStrip() {
  const standards = [
    {
      code: "ISO",
      number: "9001",
      title: "Quality Management",
      category: "International standard",
      accent: "#245f9e",
      href: "https://www.iso.org/standard/62085.html",
    },
    {
      code: "ISO",
      number: "14001",
      title: "Environmental Management",
      category: "International standard",
      accent: "#27834a",
      href: "https://www.iso.org/standard/60857.html",
    },
    {
      code: "IATF",
      number: "16949",
      title: "Automotive Quality Management",
      category: "Automotive industry standard",
      accent: "#315b83",
      href: "https://www.iatfglobaloversight.org/",
    },
    {
      code: "AS",
      number: "9100D",
      title: "Aerospace Quality Management",
      category: "Aerospace industry standard",
      accent: "#465c9a",
      href: "https://iaqg.org/certification/",
    },
  ];

  return (
    <div
      id="certificates"
      aria-label="Quality systems and industry standards references"
      className="mt-24 border-t border-ink/15 pt-14"
    >
      <div className="mb-9 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow text-[10px] text-brass-deep">
            QUALITY FRAMEWORKS
          </p>
          <h3 className="mt-3 font-display text-3xl leading-tight text-ink md:text-4xl">
            Standards that shape quality.
          </h3>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-ink/60">
          A reference to recognised quality and management standards relevant
          to manufacturing programmes.
        </p>
      </div>

      <Reveal className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
        {standards.map((standard) => (
          <a
            key={standard.number}
            href={standard.href}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open official ${standard.code} ${standard.number} reference`}
            className="group flex min-h-[230px] flex-col items-center justify-between border border-ink/12 bg-white/65 px-4 py-6 text-center shadow-[0_12px_35px_rgba(30,25,15,0.04)] transition-all duration-500 hover:-translate-y-1 hover:border-brass/60 hover:shadow-[0_18px_40px_rgba(30,25,15,0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass md:min-h-[260px] md:px-5 md:py-7"
          >
            <div
              className="flex min-h-28 w-full items-center justify-center border-y border-ink/15 px-2 py-5 transition-colors duration-300 group-hover:border-brass/70 md:min-h-32"
              style={{ color: standard.accent }}
              aria-label={`${standard.code} ${standard.number} standards reference`}
            >
              <span className="text-center font-display text-[2rem] font-semibold leading-none tracking-tight md:text-[2.6rem]">
                {standard.code}<span className="ml-2 font-mono text-[1.05rem] font-medium tracking-normal md:text-xl">{standard.number}</span>
              </span>
            </div>

            <div className="mt-5">
              <h4 className="font-display text-xl leading-tight text-ink md:text-2xl">
                {standard.title}
              </h4>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.13em] text-ink/45 md:text-[10px]">
                {standard.category}
              </p>
            </div>
            <span className="mt-4 font-mono text-[9px] uppercase tracking-[0.14em] text-brass-deep underline-offset-4 group-hover:underline">
              Official reference ↗
            </span>
          </a>
        ))}
      </Reveal>

      <p className="mt-5 text-[10px] leading-relaxed text-ink/45">
Standards references for demonstration only. These links identify the standards and their issuing or oversight organisations; they do not represent certification, accreditation, membership, approval or endorsement of Meridian Athletic Works.
      </p>
    </div>
  );
}

export function QualityAndCertificationsSection() {
  return (
    <section
      id="quality"
      aria-labelledby="quality-title"
      className="bg-paper py-28 text-ink md:py-40"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <WordHeading
              id="quality-title"
              text={"Where the garment\n*is decided.*"}
              accentClass="text-brass-deep"
              className="text-[clamp(3rem,8vw,7.6rem)] leading-[0.92]"
            />
          </div>
          <Reveal className="lg:col-span-4" delay={150}>
            <p className="text-[15px] leading-relaxed text-ink/70">
              Athletic apparel is judged up close. Every production run is evaluated across fabric texture, seam stitching, embroidery density, sublimation sharpness, garment construction, finishing, and final quality inspection.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-12 md:gap-5">
          {QUALITY_DETAILS.map((item, idx) => (
            <QualityTile key={item.n} d={item} i={idx} />
          ))}
        </div>

        <CertificationsStrip />
      </div>
    </section>
  );
}
