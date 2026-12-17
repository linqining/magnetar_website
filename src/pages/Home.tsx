import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { PageMeta } from "../components/common/PageMeta";
import { Reveal } from "../components/generated/Reveal";
import { ProvingPipeline } from "../components/generated/ProvingPipeline";
import { MetricCounter } from "../components/generated/MetricCounter";
import { SectionHeading } from "../components/generated/SectionHeading";
import { CodePanel } from "../components/generated/CodePanel";
import { MetricBars } from "../components/generated/MetricBars";
import { getHomeContent } from "../data/siteContent";
import { useI18n } from "../lib/i18n";

export default function Home() {
  const { t, localize } = useI18n();
  const [rawData, setRawData] = useState<Awaited<ReturnType<typeof getHomeContent>> | null>(null);

  useEffect(() => {
    let alive = true;
    getHomeContent().then((content) => {
      if (alive) setRawData(content);
    });
    return () => {
      alive = false;
    };
  }, []);

  const data = useMemo(() => (rawData ? localize(rawData) : null), [rawData, localize]);

  if (!data) return <div className="min-h-[70vh]" />;

  const { hero, metrics, pillars, stages, benchmarkWorkloads, applications, codeSamples } = data;
  const headWorkload = benchmarkWorkloads[0];
  const headRows = headWorkload.rows;
  const primary = headRows.find((row) => row.primary);
  const baseline = headRows[1];
  const ratio =
    primary && baseline ? Math.round(baseline.proveMs / primary.proveMs) : 0;

  return (
    <>
      <PageMeta
        title="MagnetarVM — Post-quantum RV64IM zkVM for client-side proofs"
        description="Prove ordinary RV64IM programs in a ~100 MiB memory budget, verify in milliseconds with a 275 KiB browser module or on Ethereum. Reproducible benchmarks, honest trade-offs."
        keywords={["zkVM", "zero-knowledge", "post-quantum", "RV64IM", "browser verification"]}
      />

      <section className="relative overflow-hidden border-b border-vm-line">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #232A33 1px, transparent 1px), linear-gradient(to bottom, #232A33 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            maskImage: "radial-gradient(ellipse at 70% 20%, black 20%, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at 70% 20%, black 20%, transparent 72%)",
          }}
        />
        <div className="relative mx-auto max-w-[1200px] px-5 pb-14 pt-12 md:px-6 md:pb-20 md:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_1fr] lg:gap-14">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                {hero.eyebrow.split(" · ").map((item) => (
                  <span
                    key={item}
                    className="rounded-chip border border-vm-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-vm-dim"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <h1
                data-font-role="hero-h1"
                className="mt-6 text-vm-ink"
              >
                {hero.title.map((segment, index) => (
                  <span
                    key={segment}
                    className={`block ${index === 2 ? "text-vm-signal" : ""}`}
                  >
                    {segment.trim()}
                  </span>
                ))}
              </h1>

              <p className="mt-5 max-w-[52ch] text-[15px] leading-[1.7] text-vm-dim md:text-[16px]">
                {hero.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to={hero.primaryCta.href}
                  className="inline-flex h-11 items-center gap-2 rounded-control bg-vm-signal px-4 text-[13px] font-medium text-[#0A0C0F] transition-all duration-150 hover:-translate-y-0.5 hover:bg-vm-signal-deep"
                >
                  {hero.primaryCta.label}
                  <ArrowRight size={15} strokeWidth={2.4} />
                </Link>
                <Link
                  to={hero.secondaryCta.href}
                  className="inline-flex h-11 items-center rounded-control border border-vm-line-strong px-4 text-[13px] text-vm-ink transition-colors duration-150 hover:border-vm-signal"
                >
                  {hero.secondaryCta.label}
                </Link>
                <Link
                  to={hero.tertiaryCta.href}
                  className="inline-flex items-center gap-1 text-[13px] text-vm-dim underline decoration-vm-line-strong underline-offset-4 transition-colors duration-150 hover:text-vm-ink"
                >
                  {hero.tertiaryCta.label}
                  <ArrowUpRight size={13} />
                </Link>
              </div>

              <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                {t("Measured on Apple M3 Pro · 12 threads · v0.1 · conditions on every figure")}
              </p>
            </div>

            <div className="lg:pl-2">
              <ProvingPipeline nodes={stages} />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-10 md:px-6">
          <div className="grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line sm:grid-cols-2 md:grid-cols-4">
            {metrics.map((metric) => (
              <div key={metric.label} className="bg-vm-panel">
                <MetricCounter
                  value={metric.value}
                  unit={metric.unit}
                  label={metric.label}
                  condition={metric.condition}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-24">
          <Reveal>
            <SectionHeading
              eyebrow={t("Commercial value")}
              title={t("What changes when proving moves to the endpoint")}
              description={t(
                "Three cost and risk structures shift at once: who pays for proving, who has to custody raw data, and where a proof can be verified.",
              )}
            >
              <Link
                to="/why-magnetar"
                className="inline-flex items-center gap-1.5 text-[13px] text-vm-signal hover:underline hover:underline-offset-4"
              >
                {t("Read the full argument")} <ArrowRight size={14} />
              </Link>
            </SectionHeading>
          </Reveal>

          <div className="mt-10 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line md:grid-cols-3">
            {pillars.map((pillar) => (
              <Link
                key={pillar.id}
                to={pillar.link}
                className="group bg-vm-panel p-6 transition-all duration-200 hover:-translate-y-[3px] hover:bg-vm-raised"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] tracking-[0.14em] text-vm-faint">
                    {pillar.index}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-vm-signal">
                    {pillar.tag}
                  </span>
                </div>
                <h3 className="mt-5 text-[18px] leading-snug text-vm-ink">{pillar.title}</h3>
                <p className="mt-3 text-[13px] leading-relaxed text-vm-dim">{pillar.body}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-[12px] text-vm-signal opacity-80 transition-opacity duration-150 group-hover:opacity-100">
                  {pillar.linkLabel} <ArrowRight size={13} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
            <div>
              <SectionHeading
                eyebrow={t("Architecture")}
                title={t("From standard Rust to 120-bit ZK in five stages")}
                description={t(
                  "Each stage has a published input, output and memory contract, so the settlement layer can change without touching the guest program.",
                )}
              />
              <div className="mt-7 flex flex-wrap gap-2">
                {stages.map((stage) => (
                  <Link
                    key={stage.id}
                    to={`/architecture#${stage.id}`}
                    className="rounded-chip border border-vm-line px-2.5 py-1 font-mono text-[10px] text-vm-dim transition-colors duration-150 hover:border-vm-signal hover:text-vm-ink"
                  >
                    {stage.index} · {stage.name}
                  </Link>
                ))}
              </div>
              <Link
                to="/architecture"
                className="mt-7 inline-flex items-center gap-1.5 text-[13px] text-vm-signal hover:underline hover:underline-offset-4"
              >
                {t("Open the stage-by-stage view")} <ArrowRight size={14} />
              </Link>
            </div>
            <ProvingPipeline nodes={stages} compact />
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-24">
          <Reveal>
            <SectionHeading
              eyebrow={t("Benchmarks")}
              title={t("One workload, measured on the same machine")}
              description={headWorkload.note}
            />
          </Reveal>
          <div className="mt-9 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line lg:grid-cols-[1.25fr_1fr]">
            <div className="bg-vm-panel p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                {headWorkload.label}
              </p>
              <div className="mt-5">
                <MetricBars rows={headRows} metric={{ id: "proveMs", label: t("Prove time"), unit: "ms" }} />
              </div>
            </div>
            <div className="bg-vm-panel p-6">
              <p className="font-mono text-[38px] font-bold leading-none text-vm-signal md:text-[44px]">
                {ratio}
                <span className="ml-1 text-[16px] text-vm-faint">×</span>
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-vm-dim">
                {t(
                  "Faster proving than the fastest measured SP1 v5 run for this workload, with the whole trace inside 104 MiB instead of multiple GiB.",
                )}
              </p>
              <p className="mt-3 font-mono text-[10px] leading-relaxed text-vm-faint">
                {t("Ratio derived from the two rows on the left; not a cross-machine claim.")}
              </p>
              <Link
                to="/benchmarks"
                className="mt-6 inline-flex items-center gap-1.5 text-[13px] text-vm-signal hover:underline hover:underline-offset-4"
              >
                {t("Full benchmark explorer")} <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-6 md:py-16">
          <div className="grid items-center gap-8 rounded-panel border border-vm-line bg-vm-panel p-6 md:grid-cols-[1.1fr_1fr] md:p-8">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-vm-faint">
                {t("Client-side verification")}
              </p>
              <h2
                data-font-role="section-h2"
                className="mt-3 text-vm-ink"
              >
                {t("A 120-bit ZK proof you can check in this tab")}
              </h2>
              <p className="mt-3 max-w-[48ch] text-[14px] leading-relaxed text-vm-dim">
                {t(
                  "The demo loads a bundled rollup-batch proof, verifies it locally with the WASM module, and rejects the same proof after a single flipped byte. Example data, clearly labelled.",
                )}
              </p>
              <Link
                to="/verifier"
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-control bg-vm-signal px-4 text-[13px] font-medium text-[#0A0C0F] transition-colors duration-150 hover:bg-vm-signal-deep"
              >
                {t("Verify in your browser")} <ArrowRight size={15} strokeWidth={2.4} />
              </Link>
            </div>
            <ul className="space-y-2 border border-vm-line bg-vm-base p-4 font-mono text-[11px]">
              {[
                "commit · Mosaic + Ligerito",
                "sumcheck · Twist & Shout",
                "zk · Libra opening",
                "aggregate · public input bound",
              ].map((line) => (
                <li key={line} className="flex items-center gap-2 text-vm-dim">
                  <Check size={12} className="text-vm-verified" strokeWidth={3} />
                  {t(line)}
                </li>
              ))}
              <li className="flex items-center gap-2 pt-2 text-vm-rejected">
                <span className="text-[10px]">[reject]</span> {t("flipped byte · digest mismatch")}
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-24">
          <Reveal>
            <SectionHeading
              eyebrow={t("Applications")}
              title={t("Reference programs, with what the verifier can and cannot see")}
              description={t(
                "Three shipped examples covering the shapes most teams start with: a credential predicate, a private batch, and a bare-metal starter.",
              )}
            >
              <Link
                to="/applications"
                className="inline-flex items-center gap-1.5 text-[13px] text-vm-signal hover:underline hover:underline-offset-4"
              >
                {t("All applications")} <ArrowRight size={14} />
              </Link>
            </SectionHeading>
          </Reveal>
          <div className="mt-10 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line md:grid-cols-3">
            {applications.map((app) => (
              <Link
                key={app.id}
                to={`/applications#${app.id}`}
                className="group flex flex-col bg-vm-panel p-6 transition-colors duration-200 hover:bg-vm-raised"
              >
                <span
                  className={`h-0.5 w-10 ${
                    app.accent === "verified"
                      ? "bg-vm-verified"
                      : app.accent === "signal"
                        ? "bg-vm-signal"
                        : "bg-vm-line-strong"
                  }`}
                />
                <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                  {app.cycles} · {app.prove}
                </p>
                <h3 className="mt-2 text-[17px] text-vm-ink">{app.name}</h3>
                <p className="mt-2.5 flex-1 text-[13px] leading-relaxed text-vm-dim">
                  {app.summary}
                </p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {app.industries.map((industry) => (
                    <span
                      key={industry}
                      className="rounded-chip border border-vm-line px-2 py-0.5 font-mono text-[10px] text-vm-faint"
                    >
                      {industry}
                    </span>
                  ))}
                </div>
                <span className="mt-4 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                  {t("EXAMPLE PROJECT")}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <SectionHeading
                eyebrow={t("Developer experience")}
                title={t("A guest program, a host prover, one CLI")}
                description={t(
                  "Write #![no_std] Rust, prove with 120-bit ZK from the SDK, scaffold and profile with cargo-magnetar.",
                )}
              />
              <ol className="mt-8 space-y-4">
                {[
                  { step: "01", title: t("Install the toolchain"), body: "cargo install cargo-magnetar" },
                  { step: "02", title: t("Scaffold a guest"), body: "cargo magnetar new zk-credential" },
                  { step: "03", title: t("Prove and verify"), body: "cargo magnetar prove --zk 120" },
                ].map((item) => (
                  <li key={item.step} className="flex gap-4 border-b border-vm-line pb-4">
                    <span className="font-mono text-[11px] text-vm-faint">{item.step}</span>
                    <div>
                      <p className="text-[14px] text-vm-ink">{item.title}</p>
                      <p className="mt-1 font-mono text-[11px] text-vm-dim">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link
                to="/developers"
                className="mt-6 inline-flex items-center gap-1.5 text-[13px] text-vm-signal hover:underline hover:underline-offset-4"
              >
                {t("Five-minute start and SDK docs")} <ArrowRight size={14} />
              </Link>
            </div>
            <CodePanel samples={codeSamples} />
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-16">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-vm-faint">
                {t("Delivery")}
              </p>
              <h2
                data-font-role="section-h2"
                className="mt-3 text-vm-ink"
              >
                {t("Phases 0–8 shipped. Cloud acceleration and outer SNARK next.")}
              </h2>
            </div>
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-1.5 text-[13px] text-vm-signal hover:underline hover:underline-offset-4"
            >
              {t("Full roadmap")} <ArrowRight size={14} />
            </Link>
          </div>
          <div className="mt-8 flex h-2 overflow-hidden rounded-[1px] bg-vm-line">
            <span className="h-full w-[76%] bg-vm-verified" />
            <span className="h-full w-[12%] bg-vm-signal" />
            <span className="h-full w-[12%] bg-vm-line-strong" />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-8 gap-y-2 font-mono text-[10px] text-vm-faint">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 bg-vm-verified" /> {t("shipped · phases 0–8")}
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 bg-vm-signal" /> {t("near-term · cloud AVX-512")}
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 bg-vm-line-strong" /> {t("planned · GPU, outer SNARK")}
            </span>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-20">
          <div className="flex flex-col gap-6 rounded-panel border border-vm-line bg-vm-panel p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <div>
              <h2
                data-font-role="section-h2"
                className="text-vm-ink"
              >
                {t("Bring your workload. We will show you the cost and the trade-offs.")}
              </h2>
              <p className="mt-2 max-w-[60ch] text-[13px] leading-relaxed text-vm-dim">
                {t(
                  "Technical call, no deck: we run your program shape against the same benchmark harness published on this site.",
                )}
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-control bg-vm-signal px-4 text-[13px] font-medium text-[#0A0C0F] transition-colors duration-150 hover:bg-vm-signal-deep"
            >
              {t("Book a technical call")} <ArrowUpRight size={15} strokeWidth={2.4} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
