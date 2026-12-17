import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown, Terminal } from "lucide-react";
import { PageMeta } from "../components/common/PageMeta";
import { CodePanel } from "../components/generated/CodePanel";
import { SectionHeading } from "../components/generated/SectionHeading";
import { getDevelopersContent } from "../data/siteContent";
import { getDocsIndex, type DocSummary } from "../data/docs";
import { useI18n } from "../lib/i18n";

export default function Developers() {
  const { t, localize } = useI18n();
  const [rawData, setRawData] = useState<Awaited<ReturnType<typeof getDevelopersContent>> | null>(
    null,
  );
  const [rawDocs, setRawDocs] = useState<DocSummary[]>([]);

  useEffect(() => {
    let alive = true;
    Promise.all([getDevelopersContent(), getDocsIndex()]).then(([content, docItems]) => {
      if (alive) {
        setRawData(content);
        setRawDocs(docItems);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const data = useMemo(() => (rawData ? localize(rawData) : null), [rawData, localize]);
  const docs = useMemo(() => localize(rawDocs), [rawDocs, localize]);

  if (!data) return <div className="min-h-[70vh]" />;

  return (
    <>
      <PageMeta
        title="Developers — 5-minute quickstart for the MagnetarVM zkVM"
        description="Write a #![no_std] Rust guest, prove with 120-bit ZK from the SDK, scaffold and benchmark with cargo-magnetar. Integration checklist and SDK documentation topics in one place."
        keywords={["zkVM SDK", "cargo-magnetar", "Rust zkVM quickstart"]}
      />

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-vm-faint">
            {t("Developer experience")}
          </p>
          <h1
            data-font-role="page-h1"
            className="mt-4 max-w-[24ch] text-vm-ink"
          >
            {t("From install to a verified proof in five minutes")}
          </h1>
          <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.7] text-vm-dim md:text-[16px]">
            {t(
              "Guests are ordinary Rust. Hosts call the prover as a library. The CLI wraps both for scripts, CI and reproducible benchmarks.",
            )}
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Link
              to="/verifier"
              className="inline-flex h-11 items-center gap-2 rounded-control bg-vm-signal px-4 text-[13px] font-medium text-[#0A0C0F] transition-colors duration-150 hover:bg-vm-signal-deep"
            >
              {t("See a proof verified")} <ArrowRight size={14} />
            </Link>
            <a
              href="#docs"
              className="inline-flex h-11 items-center gap-2 rounded-control border border-vm-line-strong px-4 text-[13px] text-vm-ink transition-colors duration-150 hover:border-vm-signal"
            >
              {t("Jump to docs topics")} <ChevronDown size={14} />
            </a>
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-6 md:py-16">
          <div className="grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line md:grid-cols-3">
            {[
              {
                step: "01",
                title: t("Install the toolchain"),
                body: t("One binary, no local proving service to run."),
                command: "cargo install cargo-magnetar",
              },
              {
                step: "02",
                title: t("Scaffold a guest"),
                body: t("Guest, host and fixture layout generated together."),
                command: "cargo magnetar new zk-credential",
              },
              {
                step: "03",
                title: t("Prove and verify"),
                body: t("120-bit ZK on by default in the scaffold."),
                command: "cargo magnetar prove --zk 120",
              },
            ].map((item) => (
              <div key={item.step} className="bg-vm-panel p-5">
                <p className="font-mono text-[10px] tracking-[0.14em] text-vm-faint">{item.step}</p>
                <h2 className="mt-2 text-[16px] text-vm-ink">{item.title}</h2>
                <p className="mt-1.5 text-[12px] leading-relaxed text-vm-dim">{item.body}</p>
                <p className="mt-4 flex items-center gap-2 rounded-control border border-vm-line bg-vm-base px-3 py-2 font-mono text-[11px] text-vm-dim">
                  <Terminal size={12} className="shrink-0 text-vm-signal" />
                  <span className="truncate">{item.command}</span>
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <CodePanel samples={data.codeSamples} />
          </div>
        </div>
      </section>

      <section id="docs" className="scroll-mt-24 border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-20">
          <SectionHeading
            eyebrow={t("Documentation")}
            title={t("Four references that answer the integration questions")}
            description={t(
              "Each one is a full in-site page covering contracts, primitives, tooling and settlement with the same numbers used elsewhere.",
            )}
          />
          <div className="mt-8 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line md:grid-cols-2">
            {docs.map((doc) => (
              <Link
                key={doc.slug}
                to={`/docs/${doc.slug}`}
                className="group flex flex-col bg-vm-panel p-5 transition-colors duration-150 hover:bg-vm-raised md:p-6"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-signal">
                  {t("DOC")}
                </p>
                <h3 className="mt-2 text-[17px] text-vm-ink">{doc.title}</h3>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-vm-dim">{doc.summary}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 border-t border-vm-line pt-4 text-[12px] text-vm-signal">
                  {t("Read the document")}
                  <ArrowRight
                    size={13}
                    className="transition-transform duration-150 group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-20">
          <SectionHeading
            eyebrow={t("Integration checklist")}
            title={t("Three deployment shapes, three checklists")}
            description={t(
              "Pick the shape that matches where verification happens, then verify each item before shipping.",
            )}
          />
          <div className="mt-8 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line md:grid-cols-3">
            {data.checklistGroups.map((group) => (
              <div key={group.role} className="bg-vm-panel p-5">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-signal">
                  {group.role}
                </h3>
                <ul className="mt-4 space-y-3">
                  {group.items.map((item) => (
                    <li key={item} className="flex gap-2.5 text-[13px] leading-relaxed text-vm-dim">
                      <span className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-[2px] border border-vm-line-strong" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-6 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-vm-faint">
                {t("FAQ")}
              </p>
              <h2
                data-font-role="section-h2"
                className="mt-3 text-vm-ink"
              >
                {t("Questions that come up first")}
              </h2>
              <Link
                to="/contact"
                className="mt-5 inline-flex items-center gap-1.5 text-[13px] text-vm-signal hover:underline hover:underline-offset-4"
              >
                {t("Ask something else")} <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="divide-y divide-vm-line border-y border-vm-line">
              {data.faqItems.map((item) => (
                <details key={item.question} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] text-vm-ink">
                    {item.question}
                    <ChevronDown
                      size={16}
                      className="shrink-0 text-vm-faint transition-transform duration-200 group-open:rotate-180"
                    />
                  </summary>
                  <p className="mt-3 max-w-[70ch] text-[13px] leading-relaxed text-vm-dim">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
