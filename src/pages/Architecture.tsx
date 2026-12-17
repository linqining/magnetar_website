import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Lock } from "lucide-react";
import { PageMeta } from "../components/common/PageMeta";
import { Reveal } from "../components/generated/Reveal";
import { SectionHeading } from "../components/generated/SectionHeading";
import { getArchitectureContent } from "../data/siteContent";
import { useI18n } from "../lib/i18n";

const securityParams = [
  { label: "Field", value: "GF(2^128)" },
  { label: "Security", value: "120-bit UDR" },
  { label: "Hash", value: "SHA-256" },
  { label: "Trusted setup", value: "Not required" },
];

export default function Architecture() {
  const { t, localize } = useI18n();
  const [rawData, setRawData] = useState<Awaited<ReturnType<typeof getArchitectureContent>> | null>(
    null,
  );
  const [activeId, setActiveId] = useState("program");

  useEffect(() => {
    let alive = true;
    getArchitectureContent().then((content) => {
      if (alive) setRawData(content);
    });
    return () => {
      alive = false;
    };
  }, []);

  const data = useMemo(() => (rawData ? localize(rawData) : null), [rawData, localize]);

  if (!data) return <div className="min-h-[70vh]" />;

  const { stages } = data;

  return (
    <>
      <PageMeta
        title="Architecture — MagnetarVM RV64IM zkVM pipeline"
        description="Guest program, execution trace, Mosaic commitment over GF(2^128), Libra zero-knowledge with IVC, then browser WASM or EVM settlement. Inputs, outputs and memory bounds for every stage."
        keywords={["zkVM architecture", "MosaicPCS", "Ligerito", "Libra zero-knowledge"]}
      />

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-vm-faint">
            {t("Interactive system architecture")}
          </p>
          <h1
            data-font-role="page-h1"
            className="mt-4 max-w-[26ch] text-vm-ink"
          >
            {t("From standard Rust to 120-bit ZK in five stages")}
          </h1>
          <p className="mt-5 max-w-[60ch] text-[15px] leading-[1.7] text-vm-dim md:text-[16px]">
            {t(
              "Each stage has a published input, output and memory contract. Select a stage to read the primitives it uses and the module that implements it.",
            )}
          </p>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-6 md:py-16">
          <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-12">
            <nav aria-label="Pipeline stages" className="lg:sticky lg:top-24 lg:self-start">
              <ol className="flex gap-2 overflow-x-auto overflow-y-hidden pb-2 no-scrollbar lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0">
                {stages.map((stage) => (
                  <li key={stage.id} className="shrink-0 lg:border-b lg:border-vm-line lg:last:border-b-0">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(stage.id);
                        document.getElementById(stage.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className={`flex w-full items-center gap-3 rounded-control px-3 py-2.5 text-left font-mono text-[11px] transition-colors duration-150 lg:rounded-none lg:px-0 ${
                        activeId === stage.id
                          ? "bg-vm-raised text-vm-signal lg:bg-transparent"
                          : "text-vm-dim hover:text-vm-ink"
                      }`}
                    >
                      <span className="text-vm-faint">{stage.index}</span>
                      {stage.name}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="space-y-6">
              {stages.map((stage) => (
                <Reveal key={stage.id}>
                  <article
                    id={stage.id}
                    className="scroll-mt-24 rounded-panel border border-vm-line bg-vm-panel p-5 md:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-signal">
                        {stage.index} · {stage.name}
                      </p>
                      <span className="font-mono text-[10px] text-vm-faint">{stage.meta}</span>
                    </div>
                    <h2
                      data-font-role="section-h2"
                      className="mt-3 text-vm-ink"
                    >
                      {stage.title}
                    </h2>
                    <p className="mt-3 max-w-[62ch] text-[14px] leading-[1.75] text-vm-dim">
                      {stage.summary}
                    </p>
                    <dl className="mt-5 grid gap-px overflow-hidden rounded-control border border-vm-line bg-vm-line sm:grid-cols-2">
                      {[
                        { key: t("Input"), value: stage.input },
                        { key: t("Output"), value: stage.output },
                        { key: t("Primitives"), value: stage.primitives },
                        { key: t("Memory"), value: stage.memory },
                      ].map((row) => (
                        <div key={row.key} className="bg-vm-base p-3">
                          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-vm-faint">
                            {row.key}
                          </dt>
                          <dd className="mt-1 font-mono text-[11px] leading-relaxed text-vm-ink">
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-3 font-mono text-[10px] text-vm-faint">{stage.module}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="dataflow" className="scroll-mt-24 border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-20">
          <SectionHeading
            eyebrow={t("Data path")}
            title={t("Private inputs stay inside the device process")}
            description={t(
              "SYS_HINT is the only inbound channel for private data. SYS_COMMIT exports a 32-byte digest, which is what a verifier or auditor ever receives.",
            )}
          />

          <div className="mt-9 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line lg:grid-cols-[1fr_auto_1fr]">
            <div className="bg-vm-panel p-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                  {t("Stays on device")}
                </p>
                <Lock size={13} className="text-vm-verified" />
              </div>
              <ul className="mt-4 space-y-2.5">
                {[
                  "Passport or document scan",
                  "JWT session payload",
                  "Account balance and history",
                  "Tax transcript",
                ].map((item) => (
                  <li
                    key={item}
                    className="rounded-control border border-dashed border-vm-line-strong px-3 py-2 font-mono text-[11px] text-vm-dim"
                  >
                    {t(item)}
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-mono text-[10px] text-vm-faint">
                {t("guest program · SYS_HINT")}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 bg-vm-panel px-4 py-5 lg:w-[150px] lg:flex-col">
              <span className="h-px w-10 bg-vm-signal lg:h-10 lg:w-px" />
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-vm-signal">
                {t("commit")}
              </span>
              <span className="h-px w-10 bg-vm-signal lg:h-10 lg:w-px" />
            </div>

            <div className="bg-vm-panel p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                {t("Leaves the device")}
              </p>
              <div className="mt-4 rounded-control border border-vm-signal/50 bg-vm-base p-4">
                <p className="font-mono text-[11px] text-vm-signal">
                  {t("32-byte SYS_COMMIT digest")}
                </p>
                <p className="mt-2 font-mono text-[10px] leading-relaxed text-vm-faint">
                  {t("0x7c1f…a4e2 · per-proof public input")}
                </p>
              </div>
              <ul className="mt-4 space-y-2">
                {[
                  "Verifier sees the digest and the boolean result",
                  "No raw field ever crosses the boundary",
                  "Custody scope narrows to the commitment",
                ].map((item) => (
                  <li key={item} className="flex gap-2 text-[12px] leading-relaxed text-vm-dim">
                    <Check size={12} className="mt-1 shrink-0 text-vm-verified" strokeWidth={3} />
                    {t(item)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-20">
          <SectionHeading
            eyebrow={t("Security parameters")}
            title={t("Parameters you can check without asking")}
            description={t(
              "The native proof path is post-quantum: binary fields and SHA-256, with no trusted setup and no elliptic-curve assumption.",
            )}
          />
          <div className="mt-8 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line sm:grid-cols-2 lg:grid-cols-4">
            {securityParams.map((param) => (
              <div key={param.label} className="bg-vm-panel p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                  {t(param.label)}
                </p>
                <p className="mt-3 font-mono text-[20px] text-vm-ink md:text-[24px]">
                  {t(param.value)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-16">
          <div className="flex flex-col gap-6 rounded-panel border border-vm-line bg-vm-panel p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2
                data-font-role="section-h2"
                className="text-vm-ink"
              >
                {t("One architecture, two settlement paths")}
              </h2>
              <p className="mt-2 max-w-[62ch] text-[13px] leading-relaxed text-vm-dim">
                {t(
                  "Verify in the browser, or wrap the same statement in Groth16 and settle through MagnetarVerifier.sol. Both paths are documented and both have measured costs on the benchmark page.",
                )}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Link
                to="/benchmarks"
                className="inline-flex h-11 items-center gap-2 rounded-control border border-vm-line-strong px-4 text-[13px] text-vm-ink transition-colors duration-150 hover:border-vm-signal"
              >
                {t("See the numbers")} <ArrowRight size={14} />
              </Link>
              <Link
                to="/docs/architecture"
                className="inline-flex h-11 items-center gap-2 rounded-control bg-vm-signal px-4 text-[13px] font-medium text-[#0A0C0F] transition-colors duration-150 hover:bg-vm-signal-deep"
              >
                {t("Integration docs")} <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
