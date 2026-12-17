import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { PageMeta } from "../components/common/PageMeta";
import { Reveal } from "../components/generated/Reveal";
import { SectionHeading } from "../components/generated/SectionHeading";
import { getApplicationsContent } from "../data/siteContent";
import { useI18n } from "../lib/i18n";

function FitDots({ level }: { level: 1 | 2 | 3 }) {
  const { locale } = useI18n();
  return (
    <span
      className="flex items-center gap-1"
      aria-label={locale === "zh-CN" ? `适配度 ${level} / 3` : `Fit level ${level} of 3`}
    >
      {[1, 2, 3].map((index) => (
        <span
          key={index}
          className={`h-1.5 w-1.5 rounded-full ${
            index <= level ? "bg-vm-signal" : "bg-vm-line-strong"
          }`}
        />
      ))}
    </span>
  );
}

export default function Applications() {
  const { t, localize } = useI18n();
  const [rawData, setRawData] = useState<Awaited<ReturnType<typeof getApplicationsContent>> | null>(
    null,
  );

  useEffect(() => {
    let alive = true;
    getApplicationsContent().then((content) => {
      if (alive) setRawData(content);
    });
    return () => {
      alive = false;
    };
  }, []);

  const data = useMemo(() => (rawData ? localize(rawData) : null), [rawData, localize]);

  if (!data) return <div className="min-h-[70vh]" />;

  return (
    <>
      <PageMeta
        title="Applications — privacy credentials, private batches, starter templates"
        description="Three shipped reference programs and the verifier visibility each one gives: what a verifier sees, what stays on the device, and which industries the shape fits."
        keywords={["zero-knowledge credential", "private rollup batch", "zkVM examples"]}
      />

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-vm-faint">
            {t("Reference applications")}
          </p>
          <h1
            data-font-role="page-h1"
            className="mt-4 max-w-[26ch] text-vm-ink"
          >
            {t("Reference programs, with what the verifier can and cannot see")}
          </h1>
          <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.7] text-vm-dim md:text-[16px]">
            {t(
              "Three shapes most teams start with. Each one is checked into the repository with a host harness, a guest program and a measured proof time.",
            )}
          </p>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-6 md:py-16">
          <div className="grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line md:grid-cols-3">
            {data.applications.map((app) => (
              <div key={app.id} className="flex flex-col bg-vm-panel p-6">
                <span
                  className={`h-0.5 w-12 ${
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
                <h2 className="mt-2 text-[18px] text-vm-ink">{app.name}</h2>
                <p className="mt-2.5 flex-1 text-[13px] leading-relaxed text-vm-dim">{app.summary}</p>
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
                <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.14em] text-vm-faint">
                  {t("EXAMPLE PROJECT")}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {data.applications.map((app, index) => (
        <section
          key={app.id}
          id={app.id}
          className="scroll-mt-24 border-b border-vm-line"
        >
          <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-16">
            <Reveal>
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[11px] tracking-[0.14em] text-vm-faint">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2
                  data-font-role="section-h2"
                  className="text-vm-ink"
                >
                  {app.name}
                </h2>
                <span className="rounded-chip border border-vm-line px-2.5 py-1 font-mono text-[10px] text-vm-dim">
                  {app.cycles}
                </span>
                <span className="rounded-chip border border-vm-line px-2.5 py-1 font-mono text-[10px] text-vm-dim">
                  {app.prove}
                </span>
              </div>
              <p className="mt-3 max-w-[62ch] text-[14px] leading-relaxed text-vm-dim">
                {app.summary}
              </p>

              <div className="mt-7 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line md:grid-cols-2">
                <div className="bg-vm-panel p-5">
                  <div className="flex items-center gap-2">
                    <Eye size={14} className="text-vm-verified" />
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                      {t("Verifier sees")}
                    </p>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {app.sees.map((item) => (
                      <li key={item} className="text-[13px] leading-relaxed text-vm-ink">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-vm-panel p-5">
                  <div className="flex items-center gap-2">
                    <EyeOff size={14} className="text-vm-faint" />
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                      {t("Verifier does not see")}
                    </p>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {app.gap.map((item) => (
                      <li
                        key={item}
                        className="border border-dashed border-vm-line px-3 py-2 text-[13px] leading-relaxed text-vm-faint"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      ))}

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-20">
          <SectionHeading
            eyebrow={t("Industry fit")}
            title={t("Where the shape transfers cleanly")}
            description={t(
              "A judgement based on proof size, data locality and verification target — not a customer list.",
            )}
          />
          <div className="mt-8 overflow-hidden rounded-panel border border-vm-line">
            {data.industryFits.map((fit) => (
              <div
                key={fit.domain}
                className="flex flex-col gap-2 border-b border-vm-line bg-vm-panel px-5 py-4 last:border-b-0 md:flex-row md:items-center md:gap-6"
              >
                <div className="flex w-full items-center gap-4 md:w-[240px]">
                  <FitDots level={fit.level} />
                  <span className="text-[14px] text-vm-ink">{fit.domain}</span>
                </div>
                <p className="text-[12px] leading-relaxed text-vm-dim">{fit.note}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-[62ch] font-mono text-[10px] leading-relaxed text-vm-faint">
              {t(
                "All reference applications are sample programs. No customer logos, volumes or savings are claimed on this page.",
              )}
            </p>
            <Link
              to="/developers"
              className="inline-flex items-center gap-1.5 text-[13px] text-vm-signal hover:underline hover:underline-offset-4"
            >
              {t("Start from a template")} <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
