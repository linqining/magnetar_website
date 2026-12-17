import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { PageMeta } from "../components/common/PageMeta";
import { SectionHeading } from "../components/generated/SectionHeading";
import { getRoadmapContent, type RoadmapPhase } from "../data/siteContent";
import { useI18n } from "../lib/i18n";

const statusLabel: Record<RoadmapPhase["status"], string> = {
  shipped: "Shipped",
  near: "Near-term",
  long: "Planned",
};

const statusStyle: Record<RoadmapPhase["status"], string> = {
  shipped: "border-vm-verified/50 text-vm-verified",
  near: "border-vm-signal/50 text-vm-signal",
  long: "border-vm-line-strong text-vm-faint",
};

const edgeStyle: Record<RoadmapPhase["status"], string> = {
  shipped: "border-l-vm-verified",
  near: "border-l-vm-signal",
  long: "border-l-vm-line-strong",
};

export default function Roadmap() {
  const { t, localize } = useI18n();
  const [rawData, setRawData] = useState<Awaited<ReturnType<typeof getRoadmapContent>> | null>(
    null,
  );
  const [filter, setFilter] = useState<"all" | RoadmapPhase["status"]>("all");

  useEffect(() => {
    let alive = true;
    getRoadmapContent().then((content) => {
      if (alive) setRawData(content);
    });
    return () => {
      alive = false;
    };
  }, []);

  const data = useMemo(() => (rawData ? localize(rawData) : null), [rawData, localize]);

  if (!data) return <div className="min-h-[70vh]" />;

  const phases = data.roadmapPhases.filter((phase) => filter === "all" || phase.status === filter);
  const shipped = data.roadmapPhases.filter((phase) => phase.status === "shipped");
  const planned = data.roadmapPhases.filter((phase) => phase.status !== "shipped");

  return (
    <>
      <PageMeta
        title="Roadmap — MagnetarVM delivery status"
        description="Phases 0–8 shipped: RV64IM VM, Mosaic commitment, Ligerito openings, Libra ZK, IVC, SDK, CLI, WASM verifier and the EVM bridge. Cloud AVX-512 and GPU acceleration are next."
        keywords={["zkVM roadmap", "post-quantum zkVM", "zero-knowledge delivery"]}
      />

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-vm-faint">
            {t("Execution & delivery")}
          </p>
          <h1
            data-font-role="page-h1"
            className="mt-4 max-w-[24ch] text-vm-ink"
          >
            {t("What is shipped, and what comes next")}
          </h1>
          <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.7] text-vm-dim md:text-[16px]">
            {t(
              "Core phases, SDK, CLI, the browser WASM verifier and the EVM bridge are in mainline. Remaining work is acceleration and on-chain tooling, not missing foundations.",
            )}
          </p>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-6 md:py-16">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all" as const, label: t("All phases") },
              { id: "shipped" as const, label: t("Shipped") },
              { id: "near" as const, label: t("Near-term") },
              { id: "long" as const, label: t("Planned") },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                aria-pressed={filter === item.id}
                className={`rounded-control px-3 py-2 font-mono text-[11px] transition-colors duration-150 ${
                  filter === item.id
                    ? "bg-vm-signal text-[#0A0C0F]"
                    : "border border-vm-line text-vm-dim hover:text-vm-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-7 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {phases.map((phase) => (
              <article
                key={phase.id}
                className={`rounded-panel border border-vm-line border-l-2 bg-vm-panel p-4 ${edgeStyle[phase.status]}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-vm-faint">
                    {phase.name}
                  </span>
                  <span
                    className={`rounded-chip border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] ${statusStyle[phase.status]}`}
                  >
                    {t(statusLabel[phase.status])}
                  </span>
                </div>
                <h2 className="mt-2.5 text-[14px] leading-snug text-vm-ink">{phase.title}</h2>
                <p className="mt-1.5 text-[12px] leading-relaxed text-vm-dim">{phase.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-20">
          <SectionHeading
            eyebrow={t("Scope")}
            title={t("Shipped now, versus planned")}
            description={t(
              "No phase is listed as shipped unless the code, the tests and the published benchmark rows exist together.",
            )}
          />
          <div className="mt-8 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line md:grid-cols-2">
            <div className="bg-vm-panel p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-verified">
                {t("Shipped now")}
              </p>
              <ul className="mt-4 space-y-2.5">
                {shipped.map((phase) => (
                  <li key={phase.id} className="flex gap-2.5 text-[13px] leading-relaxed text-vm-dim">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-vm-verified" />
                    {phase.title}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-vm-panel p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-signal">
                {t("Planned")}
              </p>
              <ul className="mt-4 space-y-2.5">
                {planned.map((phase) => (
                  <li key={phase.id} className="flex gap-2.5 text-[13px] leading-relaxed text-vm-dim">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-vm-line-strong" />
                    {phase.title}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 rounded-panel border border-vm-line bg-vm-panel p-4">
            <p className="font-mono text-[10px] leading-relaxed text-vm-faint">
              {t(
                "Status definitions — Shipped: merged in mainline with reproducing benchmark rows. Near-term: implementation in progress, target inside the current cycle. Planned: design agreed, no committed date. Anything else is not on this page.",
              )}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/benchmarks"
              className="inline-flex items-center gap-1.5 text-[13px] text-vm-signal hover:underline hover:underline-offset-4"
            >
              {t("Check the shipped numbers")}
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-11 items-center gap-2 rounded-control border border-vm-line-strong px-4 text-[13px] text-vm-ink transition-colors duration-150 hover:border-vm-signal"
            >
              {t("Follow delivery progress")} <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
