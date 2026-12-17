import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { PageMeta } from "../components/common/PageMeta";
import { VerifyConsole } from "../components/generated/VerifyConsole";
import { SectionHeading } from "../components/generated/SectionHeading";
import { getVerifierContent } from "../data/siteContent";
import { useI18n } from "../lib/i18n";

export default function Verifier() {
  const { t, localize } = useI18n();
  const [rawData, setRawData] = useState<Awaited<ReturnType<typeof getVerifierContent>> | null>(
    null,
  );

  useEffect(() => {
    let alive = true;
    getVerifierContent().then((content) => {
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
        title="Verifier — check a 120-bit ZK proof in your browser"
        description="Run the 275 KiB WASM verifier locally on a bundled rollup-batch proof, then flip one byte and watch the same proof get rejected. No network requests, example data clearly labelled."
        keywords={["wasm verifier", "zero-knowledge proof verification", "client-side verification"]}
      />

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-vm-faint">
            {t("Client-side verification")}
          </p>
          <h1
            data-font-role="page-h1"
            className="mt-4 max-w-[24ch] text-vm-ink"
          >
            {t("A 120-bit ZK proof you can check in this tab")}
          </h1>
          <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.7] text-vm-dim md:text-[16px]">
            {t(
              "The sample is a 32-transfer, 16-account private batch. Verification runs the commitment check, the sumcheck, the Libra opening and the aggregate step entirely in WebAssembly, with no network request.",
            )}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["rollup-batch sample", "6,360 cycles", "16 accounts · 32 transfers", "EXAMPLE DATA"].map(
              (tag) => (
                <span
                  key={tag}
                  className="rounded-chip border border-vm-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-vm-faint"
                >
                  {t(tag)}
                </span>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-6 md:py-16">
          <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            <VerifyConsole steps={data.verifierSteps} tamperSteps={data.tamperSteps} />

            <div className="space-y-4">
              <div className="rounded-panel border border-vm-line bg-vm-panel p-5">
                <div className="flex items-center gap-2">
                  <Lock size={14} className="text-vm-verified" />
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                    {t("What this demo is")}
                  </p>
                </div>
                <p className="mt-3 text-[13px] leading-relaxed text-vm-dim">
                  {t(
                    "A bundled proof artifact shipped with the page, verified by the same WASM module that is published with the project. It is example data, not a customer proof and not produced in your session.",
                  )}
                </p>
              </div>

              <div className="rounded-panel border border-vm-line bg-vm-panel p-5">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-vm-signal" />
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                    {t("Why the tamper case matters")}
                  </p>
                </div>
                <p className="mt-3 text-[13px] leading-relaxed text-vm-dim">
                  {t(
                    "A verifier that accepts everything proves nothing. Changing a single byte of the opening must break the commitment digest, and the run has to stop before aggregation.",
                  )}
                </p>
              </div>

              <div className="rounded-panel border border-vm-line bg-vm-panel p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                  {t("Getting a real artifact")}
                </p>
                <p className="mt-3 text-[13px] leading-relaxed text-vm-dim">
                  {t(
                    "Prove your own guest with the SDK or CLI, then hand the proof to the same WASM verifier in your app.",
                  )}
                </p>
                <Link
                  to="/developers"
                  className="mt-4 inline-flex items-center gap-1.5 text-[13px] text-vm-signal hover:underline hover:underline-offset-4"
                >
                  {t("Try it on your program")} <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-20">
          <SectionHeading
            eyebrow={t("What gets checked")}
            title={t("Four checks, in the order the verifier runs them")}
            description={t(
              "Each step has a fixed input and a binary outcome, so a failed run tells you exactly which binding broke.",
            )}
          />
          <ol className="mt-8 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line md:grid-cols-2">
            {data.verifierSteps.map((step, index) => (
              <li key={step.label} className="bg-vm-panel p-5">
                <p className="font-mono text-[10px] tracking-[0.14em] text-vm-faint">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-[15px] text-vm-ink">{step.label}</h3>
                <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-vm-dim">
                  {step.detail}
                </p>
              </li>
            ))}
            <li className="bg-vm-panel p-5">
              <p className="font-mono text-[10px] tracking-[0.14em] text-vm-faint">{t("LIMIT")}</p>
              <h3 className="mt-2 text-[15px] text-vm-ink">{t("No trusted setup, no network")}</h3>
              <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-vm-dim">
                {t(
                  "The verifier module is 275 KiB and its assumptions are the published ones: GF(2^128), SHA-256 and 120-bit soundness accounting.",
                )}
              </p>
            </li>
          </ol>
        </div>
      </section>
    </>
  );
}
