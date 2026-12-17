import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PageMeta } from "../components/common/PageMeta";
import { MetricBars } from "../components/generated/MetricBars";
import { SectionHeading } from "../components/generated/SectionHeading";
import { getBenchmarkContent } from "../data/siteContent";
import { useI18n } from "../lib/i18n";

const format = (value: number) =>
  value >= 1000 ? value.toLocaleString("en-US") : Number.isInteger(value) ? String(value) : value.toFixed(1);

export default function Benchmarks() {
  const { locale, t, localize } = useI18n();
  const [rawData, setRawData] = useState<Awaited<ReturnType<typeof getBenchmarkContent>> | null>(
    null,
  );
  const [suite, setSuite] = useState<"zkvm" | "commitment">("zkvm");
  const [workloadId, setWorkloadId] = useState("65k");
  const [metricId, setMetricId] = useState<"proveMs" | "rssMiB" | "verifyMs" | "proofKiB">("proveMs");

  useEffect(() => {
    let alive = true;
    getBenchmarkContent().then((content) => {
      if (alive) setRawData(content);
    });
    return () => {
      alive = false;
    };
  }, []);

  const data = useMemo(() => (rawData ? localize(rawData) : null), [rawData, localize]);

  const workloads = useMemo(() => {
    if (!data) return [];
    return suite === "zkvm" ? data.benchmarkWorkloads : data.commitmentWorkloads;
  }, [data, suite]);

  const workload = workloads.find((item) => item.id === workloadId) ?? workloads[0];

  if (!data || !workload) return <div className="min-h-[70vh]" />;

  const metric = data.benchmarkMetrics.find((item) => item.id === metricId) ?? data.benchmarkMetrics[0];
  const primary = workload.rows.find((row) => row.primary) ?? workload.rows[0];
  const baseline = workload.rows.find((row) => !row.primary) ?? workload.rows[1];
  const ratio = primary && baseline ? primary[metric.id] / baseline[metric.id] : 0;

  return (
    <>
      <PageMeta
        title="Benchmarks — MagnetarVM vs SP1 v5 and RISC Zero v3"
        description="Interactive stage A and stage B results: prove time, peak RSS, verify time and proof size, with the machine, build, thread count and measurement method attached to every table."
        keywords={["zkVM benchmark", "SP1 comparison", "RISC Zero comparison", "proving latency"]}
      />

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-vm-faint">
            {t("Reproducible benchmarks")}
          </p>
          <h1
            data-font-role="page-h1"
            className="mt-4 max-w-[26ch] text-vm-ink"
          >
            {t("Reproducible numbers, with the machine and method attached")}
          </h1>
          <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.7] text-vm-dim md:text-[16px]">
            {t(
              "Switch suite, workload and metric. Tables include the systems where another design is faster or smaller, and extrapolated rows are labelled as scaled rather than measured.",
            )}
          </p>

          <div className="mt-8 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line sm:grid-cols-2 lg:grid-cols-4">
            {data.benchmarkEnvironment.map((item) => (
              <div key={item.key} className="bg-vm-panel p-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-vm-faint">
                  {item.key}
                </p>
                <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-vm-ink">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-6 md:py-16">
          <div className="rounded-panel border border-vm-line bg-vm-panel">
            <div className="flex flex-col gap-3 border-b border-vm-line p-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "zkvm" as const, label: t("Stage B · zkVM vs SP1 & RISC Zero") },
                  { id: "commitment" as const, label: t("Stage A · commitment vs Stwo") },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSuite(item.id);
                      setWorkloadId(item.id === "zkvm" ? "65k" : "commit-65k");
                    }}
                    aria-pressed={suite === item.id}
                    className={`rounded-control px-3 py-2 font-mono text-[11px] transition-colors duration-150 ${
                      suite === item.id
                        ? "bg-vm-raised text-vm-signal"
                        : "text-vm-dim hover:text-vm-ink"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[10px] text-vm-faint">{t("data: v0.1 export")}</span>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-vm-line px-4 py-3">
              {workloads.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setWorkloadId(item.id)}
                  aria-pressed={item.id === workload.id}
                  className={`rounded-chip border px-2.5 py-1 font-mono text-[10px] transition-colors duration-150 ${
                    item.id === workload.id
                      ? "border-vm-signal text-vm-signal"
                      : "border-vm-line text-vm-dim hover:border-vm-line-strong"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-vm-line px-4 py-3">
              {data.benchmarkMetrics.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMetricId(item.id)}
                  aria-pressed={metric.id === item.id}
                  className={`rounded-control px-2.5 py-1.5 font-mono text-[10px] transition-colors duration-150 ${
                    metric.id === item.id
                      ? "bg-vm-signal text-[#0A0C0F]"
                      : "border border-vm-line text-vm-dim hover:text-vm-ink"
                  }`}
                >
                  {item.label} ({item.unit})
                </button>
              ))}
            </div>

            <div className="p-5 md:p-6">
              <MetricBars rows={workload.rows} metric={metric} />
              <p className="mt-5 font-mono text-[10px] leading-relaxed text-vm-faint">
                {workload.note}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line lg:grid-cols-[1.4fr_1fr]">
            <div className="overflow-x-auto overflow-y-hidden bg-vm-panel">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-vm-line">
                    <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                      {t("System")}
                    </th>
                    {data.benchmarkMetrics.map((item) => (
                      <th
                        key={item.id}
                        className={`px-4 py-3 text-right font-mono text-[10px] uppercase tracking-[0.12em] ${
                          metric.id === item.id
                            ? "border-t-2 border-vm-signal bg-vm-raised text-vm-ink"
                            : "text-vm-faint"
                        }`}
                      >
                        {item.label} · {item.unit}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {workload.rows.map((row) => (
                    <tr key={row.system} className="border-b border-vm-line last:border-b-0">
                      <td className={`px-4 py-3 text-[12px] ${row.primary ? "text-vm-ink" : "text-vm-dim"}`}>
                        {row.system}
                      </td>
                      {data.benchmarkMetrics.map((item) => (
                        <td
                          key={item.id}
                          className={`px-4 py-3 text-right font-mono text-[12px] ${
                            metric.id === item.id
                              ? "bg-vm-raised text-vm-ink"
                              : "text-vm-faint"
                          }`}
                        >
                          {format(row[item.id])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-vm-panel p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                {t("Reading this view")}
              </p>
              <p className="mt-3 font-mono text-[28px] font-bold leading-none text-vm-signal">
                {ratio >= 1 ? `${ratio.toFixed(1)}×` : `${(ratio * 100).toFixed(0)}%`}
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-vm-dim">
                {locale === "zh-CN"
                  ? `${primary.system} 为 ${format(primary[metric.id])} ${metric.unit}，对比 ${baseline.system} 的 ${format(baseline[metric.id])} ${metric.unit}。同工作负载、同机器、同测量方法。`
                  : `${primary.system} at ${format(primary[metric.id])} ${metric.unit} against ${baseline.system} at ${format(baseline[metric.id])} ${metric.unit}. Same workload, same machine, same measurement method.`}
              </p>
              <p className="mt-3 font-mono text-[10px] leading-relaxed text-vm-faint">
                {t("A ratio below 1 means this system is not the better choice for this dimension.")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-16">
          <SectionHeading
            eyebrow={t("Trade-offs")}
            title={t("Where this design pays a visible cost")}
            description={t(
              "Two entries are deliberately not strengths. They are listed so the comparison is usable.",
            )}
          />
          <div className="mt-8 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line md:grid-cols-2">
            <div className="border-l-2 border-vm-signal bg-vm-panel p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-signal">
                {t("Not our strength")}
              </p>
              <h3 className="mt-2 text-[16px] text-vm-ink">{t("Native proof size is larger")}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-vm-dim">
                {t(
                  "476–601 KiB native proofs are convenient for Web2, DA and WASM verification, but they are not competitive for calldata-heavy L1 posting without a wrapper.",
                )}
              </p>
            </div>
            <div className="border-l-2 border-vm-line-strong bg-vm-panel p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                {t("Known constraint")}
              </p>
              <h3 className="mt-2 text-[16px] text-vm-ink">
                {t("L1 settlement needs the outer SNARK")}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-vm-dim">
                {t(
                  "On-chain verification goes through a BN254 Groth16 wrapper and MagnetarVerifier.sol. That wrapper is classical cryptography and belongs to the settlement layer.",
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-16">
          <div className="grid gap-8 rounded-panel border border-vm-line bg-vm-panel p-6 md:grid-cols-[1.1fr_1fr] md:p-8">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-vm-faint">
                {t("Reproduce")}
              </p>
              <h2
                data-font-role="section-h2"
                className="mt-3 text-vm-ink"
              >
                {t("The harness is part of the repository")}
              </h2>
              <p className="mt-3 max-w-[52ch] text-[13px] leading-relaxed text-vm-dim">
                {t(
                  "Suites run each system in an isolated subprocess and record timing plus peak RSS per repetition. Results are exported as CSV so the tables here stay traceable.",
                )}
              </p>
              <Link
                to="/docs/sdk"
                className="mt-5 inline-flex items-center gap-1.5 text-[13px] text-vm-signal hover:underline hover:underline-offset-4"
              >
                {t("Read the method in the docs")} <ArrowRight size={14} />
              </Link>
            </div>
            <pre className="overflow-x-auto overflow-y-hidden rounded-control border border-vm-line bg-vm-base p-4 font-mono text-[11px] leading-[1.8] text-vm-dim">
              <code>{`$ cargo magnetar bench --suite stage_b
$ cargo magnetar bench --suite stage_a

# results
benchmarks/results/stage_b.csv
benchmarks/results/stage_a.csv`}</code>
            </pre>
          </div>
        </div>
      </section>
    </>
  );
}
