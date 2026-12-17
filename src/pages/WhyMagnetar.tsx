import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PageMeta } from "../components/common/PageMeta";
import { Reveal } from "../components/generated/Reveal";
import { SectionHeading } from "../components/generated/SectionHeading";
import { getWhyContent } from "../data/siteContent";
import { useI18n } from "../lib/i18n";

const money = (value: number) => {
  if (value < 10) return `$${value.toFixed(2)}`;
  return `$${Math.round(value).toLocaleString("en-US")}`;
};

const hours = (value: number) => (value < 10 ? value.toFixed(2) : Math.round(value).toLocaleString("en-US"));

export default function WhyMagnetar() {
  const { locale, t, localize } = useI18n();
  const [rawData, setRawData] = useState<Awaited<ReturnType<typeof getWhyContent>> | null>(null);
  const [workloadId, setWorkloadId] = useState("credential");
  const [logVolume, setLogVolume] = useState(6);

  useEffect(() => {
    let alive = true;
    getWhyContent().then((content) => {
      if (alive) setRawData(content);
    });
    return () => {
      alive = false;
    };
  }, []);

  const data = useMemo(() => (rawData ? localize(rawData) : null), [rawData, localize]);

  const workload = useMemo(
    () => data?.tcoWorkloads.find((item) => item.id === workloadId) ?? data?.tcoWorkloads[0],
    [data, workloadId],
  );

  if (!data || !workload) return <div className="min-h-[70vh]" />;

  const volume = Math.pow(10, logVolume);
  const rate = data.tcoAssumptions.rate;
  const cloudHours = (volume * workload.magMs) / 1000 / 3600;
  const baselineHours = (volume * workload.baselineMs) / 1000 / 3600;
  const cloudCost = cloudHours * rate;
  const baselineCost = baselineHours * rate;
  const volumeLabel =
    locale === "zh-CN"
      ? volume >= 1_000_000
        ? `每月 ${(volume / 1_000_000).toFixed(logVolume >= 7 ? 0 : 1)}M 次证明`
        : `每月 ${Math.round(volume / 1000)}K 次证明`
      : volume >= 1_000_000
        ? `${(volume / 1_000_000).toFixed(logVolume >= 7 ? 0 : 1)}M proofs / month`
        : `${Math.round(volume / 1000)}K proofs / month`;

  return (
    <>
      <PageMeta
        title="Why MagnetarVM — Proving economics, privacy and settlement"
        description="What changes when proving moves to the endpoint: server-side proving spend, the custody scope of user data, and where a proof can be verified. Includes a transparent cost model and an honest comparison matrix."
        keywords={["zkVM cost", "zero-knowledge proving cost", "privacy compliance", "post-quantum"]}
      />

      <section className="relative overflow-hidden border-b border-vm-line">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(to right, #232A33 1px, transparent 1px), linear-gradient(to bottom, #232A33 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            maskImage: "linear-gradient(to bottom, black 10%, transparent 85%)",
            WebkitMaskImage: "linear-gradient(to bottom, black 10%, transparent 85%)",
          }}
        />
        <div className="relative mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-20">
          <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-vm-faint">
                {t("Commercial value & unit economics")}
              </p>
              <h1
                data-font-role="page-h1"
                className="mt-4 max-w-[22ch] text-vm-ink"
              >
                {t("What changes when proving moves to the endpoint")}
              </h1>
              <p className="mt-5 max-w-[58ch] text-[15px] leading-[1.7] text-vm-dim md:text-[16px]">
                {t(
                  "General-purpose zkVMs ask for gigabytes of memory and seconds to minutes per proof, which pushes teams into subsidising cloud prover fleets and custodying raw user data. MagnetarVM turns proving into a local capability with a bounded memory footprint.",
                )}
              </p>
            </div>
            <aside className="self-end border-l-2 border-vm-signal bg-vm-panel p-4 font-mono text-[11px] leading-relaxed text-vm-dim">
              {t(
                "Every number on this page carries its measurement condition or calculation assumption. Where another system is better, the table says so.",
              )}
              <span className="mt-2 block text-[10px] text-vm-faint">
                {t("No quote, no guaranteed saving.")}
              </span>
            </aside>
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-20">
          <div className="space-y-12">
            {data.pillars.map((pillar) => (
              <Reveal key={pillar.id}>
                <div className="grid gap-5 border-t border-vm-line pt-8 md:grid-cols-[64px_1fr_1.2fr] md:gap-8">
                  <span className="font-mono text-[28px] leading-none text-vm-faint md:text-[32px]">
                    {pillar.index}
                  </span>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-signal">
                      {pillar.tag}
                    </p>
                    <h2
                      data-font-role="section-h2"
                      className="mt-2 text-vm-ink"
                    >
                      {pillar.title}
                    </h2>
                  </div>
                  <div>
                    <p className="text-[14px] leading-[1.75] text-vm-dim">{pillar.body}</p>
                    <Link
                      to={pillar.link}
                      className="mt-3 inline-flex items-center gap-1 text-[12px] text-vm-signal hover:underline hover:underline-offset-4"
                    >
                      {pillar.linkLabel} <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="estimator" className="scroll-mt-24 border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-24">
          <SectionHeading
            eyebrow={t("Cost model")}
            title={t("Put your own volume into the equation")}
            description={t(
              "Pick a workload shape and a monthly proof volume. The model compares endpoint execution, cloud CPU execution on this system, and a measured CPU baseline.",
            )}
          />

          <div className="mt-9 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line lg:grid-cols-[1.1fr_1fr]">
            <div className="bg-vm-panel p-5 md:p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                {t("Workload")}
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                {data.tcoWorkloads.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setWorkloadId(item.id)}
                    aria-pressed={item.id === workload.id}
                    className={`rounded-control border px-3 py-2 text-left font-mono text-[11px] transition-colors duration-150 ${
                      item.id === workload.id
                        ? "border-vm-signal bg-vm-raised text-vm-ink"
                        : "border-vm-line text-vm-dim hover:border-vm-line-strong"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mt-7">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[13px] text-vm-dim">{t("Monthly proof volume")}</span>
                  <strong className="font-mono text-[13px] text-vm-signal">{volumeLabel}</strong>
                </div>
                <input
                  type="range"
                  min={1}
                  max={7}
                  step={0.1}
                  value={logVolume}
                  onChange={(event) => setLogVolume(Number(event.target.value))}
                  aria-label={t("Monthly proof volume")}
                  className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-vm-line"
                  style={{ accentColor: "#F5B04A" }}
                />
                <div className="mt-2 flex justify-between font-mono text-[9px] text-vm-faint">
                  <span>10</span>
                  <span>1K</span>
                  <span>10K</span>
                  <span>100K</span>
                  <span>1M</span>
                  <span>10M</span>
                </div>
              </div>

              <p className="mt-6 border-l-2 border-vm-line-strong pl-3 font-mono text-[10px] leading-relaxed text-vm-faint">
                {workload.note}
              </p>
            </div>

            <div className="bg-vm-panel p-5 md:p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                {t("Monthly server-side proving spend")}
              </p>
              <div className="mt-4 space-y-3">
                <div className="rounded-control border border-vm-verified/40 bg-vm-base p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                    {t("MagnetarVM · endpoint execution")}
                  </p>
                  <p className="mt-1 font-mono text-[28px] font-bold text-vm-verified">$0</p>
                  <p className="mt-1 font-mono text-[10px] text-vm-faint">
                    {locale === "zh-CN"
                      ? `用户终端单次证明 ${workload.magMs} ms · 不计入终端设备成本`
                      : `${workload.magMs} ms per proof on the user's device · device cost excluded`}
                  </p>
                </div>
                <div className="rounded-control border border-vm-line p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                    {t("MagnetarVM · cloud CPU workers")}
                  </p>
                  <p className="mt-1 font-mono text-[24px] text-vm-dim">{money(cloudCost)}</p>
                  <p className="mt-1 font-mono text-[10px] text-vm-faint">
                    {locale === "zh-CN"
                      ? `${hours(cloudHours)} 节点小时，按 $${data.tcoAssumptions.rate.toFixed(2)}/小时计`
                      : `${hours(cloudHours)} node-hours at $${data.tcoAssumptions.rate.toFixed(2)}/hour`}
                  </p>
                </div>
                <div className="rounded-control border border-vm-line p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                    {t("SP1 v5 · cloud CPU baseline")}
                  </p>
                  <p className="mt-1 font-mono text-[24px] text-vm-dim">{money(baselineCost)}</p>
                  <p className="mt-1 font-mono text-[10px] text-vm-faint">
                    {locale === "zh-CN"
                      ? `${hours(baselineHours)} 节点小时 · 单次证明 ${workload.baselineMs.toLocaleString("en-US")} ms`
                      : `${hours(baselineHours)} node-hours · ${workload.baselineMs.toLocaleString("en-US")} ms per proof`}
                  </p>
                </div>
              </div>
              <p className="mt-4 font-mono text-[10px] leading-relaxed text-vm-faint">
                {data.tcoAssumptions.statement}
              </p>
            </div>
          </div>
          <p className="mt-3 font-mono text-[10px] text-vm-faint">{data.tcoAssumptions.disclaimer}</p>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-24">
          <SectionHeading
            eyebrow={t("Honest positioning")}
            title={t("Strengths, and the trade-offs that come with them")}
            description={t(
              "Four dimensions that decide a zkVM choice. The last row is where this design pays a visible cost.",
            )}
          />
          <div className="mt-8 overflow-x-auto overflow-y-hidden rounded-panel border border-vm-line">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-vm-line bg-vm-panel">
                  <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                    {t("Dimension")}
                  </th>
                  <th className="border-l border-vm-line bg-vm-base px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-vm-signal">
                    MagnetarVM · 120-bit ZK
                  </th>
                  <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                    SP1 v5 / RISC Zero v3
                  </th>
                  <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                    Stwo Circle STARK
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.positioningRows.map((row) => (
                  <tr key={row.dimension} className="border-b border-vm-line last:border-b-0">
                    <td className="align-top px-4 py-4 text-[12px] text-vm-dim">
                      {row.dimension}
                      {row.tradeoff && (
                        <span className="mt-1.5 block font-mono text-[9px] uppercase tracking-[0.12em] text-vm-faint">
                          {t("trade-off")}
                        </span>
                      )}
                    </td>
                    <td className="border-l border-vm-line bg-vm-panel px-4 py-4 align-top text-[12px] text-vm-ink">
                      {row.magnetar}
                    </td>
                    <td className="px-4 py-4 align-top text-[12px] text-vm-dim">{row.sp1}</td>
                    <td className="px-4 py-4 align-top text-[12px] text-vm-dim">{row.stwo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 font-mono text-[10px] leading-relaxed text-vm-faint">
            {t(
              "Comparative figures come from the same benchmark harness; dedicated-AIR results are not general-purpose zkVM results.",
            )}
          </p>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-20">
          <SectionHeading
            eyebrow={t("Fit")}
            title={t("Where this fits, and where it does not")}
            description={t(
              "Three common starting points. The right-hand column is the honest reason to pick something else.",
            )}
          />
          <div className="mt-8 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line md:grid-cols-3">
            {data.fitItems.map((item) => (
              <div key={item.title} className="bg-vm-panel p-5">
                <h3 className="text-[15px] text-vm-ink">{item.title}</h3>
                <ul className="mt-4 space-y-2">
                  {item.fits.map((entry) => (
                    <li key={entry} className="flex gap-2 text-[12px] leading-relaxed text-vm-dim">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-vm-verified" />
                      {entry}
                    </li>
                  ))}
                </ul>
                <ul className="mt-3 space-y-2 border-t border-vm-line pt-3">
                  {item.avoid.map((entry) => (
                    <li key={entry} className="flex gap-2 text-[12px] leading-relaxed text-vm-faint">
                      <span className="mt-[11px] h-px w-2.5 shrink-0 bg-vm-faint" />
                      {entry}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/benchmarks"
              className="inline-flex items-center gap-1.5 text-[13px] text-vm-signal hover:underline hover:underline-offset-4"
            >
              {t("Check the benchmark method")} <ArrowRight size={14} />
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-11 items-center gap-2 rounded-control border border-vm-line-strong px-4 text-[13px] text-vm-ink transition-colors duration-150 hover:border-vm-signal"
            >
              {t("Get your workload modelled")} <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
