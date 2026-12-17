import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Maximize2, X } from "lucide-react";
import { PageMeta } from "../components/common/PageMeta";
import { DocDiagram } from "../components/generated/DocDiagram";
import { getDocPage, type DocBlock, type FigureId } from "../data/docs";
import { useI18n } from "../lib/i18n";

function CodeBlock({ title, code }: { title: string; code: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mt-5 overflow-hidden rounded-panel border border-vm-line bg-vm-base">
      <div className="flex items-center justify-between gap-3 border-b border-vm-line px-3 py-2">
        <span className="truncate font-mono text-[10px] text-vm-faint">{title}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-control border border-vm-line px-2 py-1 font-mono text-[10px] text-vm-dim transition-colors duration-150 hover:border-vm-signal hover:text-vm-ink"
        >
          {copied ? (
            <>
              <Check size={11} className="text-vm-verified" /> {t("copied")}
            </>
          ) : (
            <>
              <Copy size={11} /> {t("copy")}
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto overflow-y-hidden px-4 py-4 font-mono text-[11px] leading-[1.8] text-vm-dim md:text-[12px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Block({
  block,
  figureIndex,
  onOpenFigure,
}: {
  block: DocBlock;
  figureIndex?: number;
  onOpenFigure: (id: FigureId, caption: string, index: number) => void;
}) {
  const { locale } = useI18n();
  if (block.kind === "paragraph") {
    return <p className="mt-4 text-[14px] leading-[1.8] text-vm-dim">{block.text}</p>;
  }
  if (block.kind === "list") {
    return (
      <ul className="mt-4 space-y-2.5">
        {block.items.map((item) => (
          <li key={item} className="flex gap-2.5 text-[14px] leading-[1.8] text-vm-dim">
            <span className="mt-[13px] h-px w-2.5 shrink-0 bg-vm-line-strong" />
            {item}
          </li>
        ))}
      </ul>
    );
  }
  if (block.kind === "code") {
    return <CodeBlock title={block.title} code={block.code} />;
  }
  if (block.kind === "table") {
    return (
      <div className="mt-5 overflow-x-auto overflow-y-hidden rounded-panel border border-vm-line">
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr className="border-b border-vm-line bg-vm-panel">
              {block.head.map((cell) => (
                <th
                  key={cell}
                  className="px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint"
                >
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row) => (
              <tr key={row.join("|")} className="border-b border-vm-line last:border-b-0">
                {row.map((cell, index) => (
                  <td
                    key={`${cell}-${index}`}
                    className={`px-4 py-3 align-top text-[12px] leading-relaxed ${
                      index === 0 ? "text-vm-ink" : "text-vm-dim"
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (block.kind === "figure") {
    const figureLabel = locale === "zh-CN" ? `图 ${figureIndex}` : `Figure ${figureIndex}`;
    return (
      <figure className="group relative mt-6 overflow-hidden rounded-panel border border-vm-line bg-vm-panel transition-colors duration-150 hover:border-vm-line-strong">
        <button
          type="button"
          onClick={() => onOpenFigure(block.id, block.caption, figureIndex ?? 0)}
          aria-label={
            locale === "zh-CN"
              ? `放大查看${figureLabel}：${block.caption}`
              : `Expand figure ${figureIndex}: ${block.caption}`
          }
          className="block w-full cursor-zoom-in overflow-x-auto overflow-y-hidden border-b border-vm-line px-3 py-4 text-left md:px-5"
        >
          <span className="block min-w-[620px]">
            <DocDiagram id={block.id} />
          </span>
        </button>
        <span className="pointer-events-none absolute right-2.5 top-2.5 inline-flex h-7 w-7 items-center justify-center rounded-control border border-vm-line bg-vm-base/[0.85] text-vm-dim opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
          <Maximize2 size={13} />
        </span>
        <figcaption className="px-4 py-3 md:px-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
            {figureLabel}
          </span>
          <p className="mt-1.5 text-[12px] leading-relaxed text-vm-dim">{block.caption}</p>
        </figcaption>
      </figure>
    );
  }
  return (
    <div className="mt-5 border-l-2 border-vm-signal bg-vm-panel p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-signal">
        {block.title}
      </p>
      <p className="mt-2 text-[13px] leading-[1.75] text-vm-dim">{block.text}</p>
    </div>
  );
}

function FigureLightbox({
  figure,
  onClose,
}: {
  figure: { id: FigureId; caption: string; index: number };
  onClose: () => void;
}) {
  const { locale, t } = useI18n();
  const figureLabel = locale === "zh-CN" ? `图 ${figure.index}` : `Figure ${figure.index}`;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={figureLabel}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex flex-col bg-vm-base/[0.96] px-4 py-5 backdrop-blur md:px-8 md:py-8"
    >
      <div className="mx-auto flex w-full max-w-[1200px] items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
            {figureLabel}
          </p>
          <p className="mt-1.5 max-w-[78ch] text-[12px] leading-relaxed text-vm-dim md:text-[13px]">
            {figure.caption}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("Close figure")}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-vm-line text-vm-dim transition-colors duration-150 hover:border-vm-signal hover:text-vm-ink"
        >
          <X size={16} />
        </button>
      </div>
      <div
        onClick={(event) => event.stopPropagation()}
        className="mx-auto mt-4 flex w-full max-w-[1200px] flex-1 items-center justify-center overflow-auto rounded-panel border border-vm-line bg-vm-panel p-3 md:p-6"
      >
        <div className="w-full min-w-[620px]">
          <DocDiagram id={figure.id} />
        </div>
      </div>
      <p className="mx-auto mt-3 w-full max-w-[1200px] font-mono text-[10px] text-vm-faint">
        {t("Esc or click outside to close")}
      </p>
    </div>
  );
}

export default function DocPage() {
  const { locale, t, localize } = useI18n();
  const { slug = "" } = useParams();
  const location = useLocation();
  const [rawData, setRawData] = useState<Awaited<ReturnType<typeof getDocPage>> | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [zoomed, setZoomed] = useState<{ id: FigureId; caption: string; index: number } | null>(
    null,
  );

  const closeZoom = useCallback(() => setZoomed(null), []);

  const openFigure = useCallback((id: FigureId, caption: string, index: number) => {
    setZoomed({ id, caption, index });
  }, []);

  useEffect(() => {
    let alive = true;
    setLoaded(false);
    setZoomed(null);
    getDocPage(slug).then((content) => {
      if (alive) {
        setRawData(content);
        setLoaded(true);
        setActiveId(content?.page.sections[0]?.id ?? "");
      }
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  useEffect(() => {
    if (location.hash) setActiveId(location.hash.slice(1));
  }, [location.hash]);

  const data = useMemo(() => (rawData ? localize(rawData) : null), [rawData, localize]);

  if (!loaded) return <div className="min-h-[70vh]" />;

  if (!data) {
    return (
      <div className="mx-auto max-w-[1200px] px-5 py-24 md:px-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-vm-faint">
          {t("Documentation")}
        </p>
        <h1 data-font-role="page-h1" className="mt-4 text-vm-ink">
          {t("Document not found")}
        </h1>
        <p className="mt-4 text-[14px] text-vm-dim">
          {t("The requested page is not part of the documentation set.")}
        </p>
        <Link
          to="/docs/architecture"
          className="mt-6 inline-flex items-center gap-1.5 text-[13px] text-vm-signal hover:underline hover:underline-offset-4"
        >
          {t("Start with the architecture document")} <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  const { page, prev, next, index } = data;

  const figureNumbers = new Map<string, number>();
  page.sections.forEach((section) => {
    section.blocks.forEach((block, blockIndex) => {
      if (block.kind === "figure") {
        figureNumbers.set(`${section.id}-${blockIndex}`, figureNumbers.size + 1);
      }
    });
  });

  const jumpTo = (id: string) => {
    setActiveId(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <PageMeta
        title={
          locale === "zh-CN"
            ? `${page.title} — MagnetarVM 文档`
            : `${page.title} — MagnetarVM documentation`
        }
        description={page.summary}
        keywords={["zkVM docs", "MagnetarVM", page.title]}
      />

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-6 md:py-16">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-vm-faint"
          >
            <Link to="/developers" className="transition-colors hover:text-vm-dim">
              {t("Developers")}
            </Link>
            <span>/</span>
            <Link to="/docs/architecture" className="transition-colors hover:text-vm-dim">
              {t("Docs")}
            </Link>
            <span>/</span>
            <span className="text-vm-dim">{page.title}</span>
          </nav>

          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-vm-faint">
            {page.eyebrow}
          </p>
          <h1 data-font-role="page-h1" className="mt-4 max-w-[26ch] text-vm-ink">
            {page.title}
          </h1>
          <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.75] text-vm-dim">
            {page.summary}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {page.meta.map((item) => (
              <span
                key={item}
                className="rounded-chip border border-vm-line px-2.5 py-1 font-mono text-[10px] text-vm-faint"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-6 md:py-16">
          <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-14">
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                {t("On this page")}
              </p>
              <ol className="mt-3 flex gap-2 overflow-x-auto overflow-y-hidden pb-2 no-scrollbar lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0">
                {page.sections.map((section, sectionIndex) => (
                  <li
                    key={section.id}
                    className="shrink-0 lg:border-b lg:border-vm-line lg:last:border-b-0"
                  >
                    <button
                      type="button"
                      onClick={() => jumpTo(section.id)}
                      className={`flex items-center gap-2 rounded-control px-2.5 py-2 text-left font-mono text-[11px] transition-colors duration-150 lg:rounded-none lg:px-0 ${
                        activeId === section.id
                          ? "bg-vm-raised text-vm-signal lg:bg-transparent"
                          : "text-vm-dim hover:text-vm-ink"
                      }`}
                    >
                      <span className="text-vm-faint">
                        {String(sectionIndex + 1).padStart(2, "0")}
                      </span>
                      {section.title}
                    </button>
                  </li>
                ))}
              </ol>

              <div className="mt-6 hidden border-t border-vm-line pt-4 lg:block">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                  {t("Documents")}
                </p>
                <ul className="mt-3 space-y-2">
                  {index.map((item) => (
                    <li key={item.slug}>
                      <Link
                        to={`/docs/${item.slug}`}
                        className={`text-[12px] transition-colors duration-150 hover:text-vm-ink ${
                          item.slug === page.slug ? "text-vm-signal" : "text-vm-dim"
                        }`}
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            <article className="min-w-0">
              {page.sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-24 border-t border-vm-line pt-8 first:border-t-0 first:pt-0 [&+section]:mt-10"
                >
                  <h2 data-font-role="section-h2" className="text-vm-ink">
                    {section.title}
                  </h2>
                  {section.blocks.map((block, blockIndex) => (
                    <Block
                      key={`${section.id}-${blockIndex}`}
                      block={block}
                      figureIndex={figureNumbers.get(`${section.id}-${blockIndex}`)}
                      onOpenFigure={openFigure}
                    />
                  ))}
                </section>
              ))}

              <div className="mt-12 flex flex-col gap-4 rounded-panel border border-vm-line bg-vm-panel p-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-[14px] text-vm-ink">
                    {t("Need this applied to your workload?")}
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-vm-dim">
                    {t(
                      "Bring the program shape and the volume; we will run it through the same harness.",
                    )}
                  </p>
                </div>
                <Link
                  to="/contact"
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-control bg-vm-signal px-3.5 text-[12px] font-medium text-[#0A0C0F] transition-colors duration-150 hover:bg-vm-signal-deep"
                >
                  {t("Book a technical call")} <ArrowUpRight size={13} strokeWidth={2.4} />
                </Link>
              </div>

              <nav className="mt-8 grid gap-px overflow-hidden rounded-panel border border-vm-line bg-vm-line sm:grid-cols-2">
                {prev ? (
                  <Link
                    to={`/docs/${prev.slug}`}
                    className="group bg-vm-panel p-4 transition-colors duration-150 hover:bg-vm-raised"
                  >
                    <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                      <ArrowLeft size={11} /> {t("Previous")}
                    </span>
                    <span className="mt-1.5 block text-[13px] text-vm-ink">{prev.title}</span>
                  </Link>
                ) : (
                  <Link
                    to="/developers"
                    className="group bg-vm-panel p-4 transition-colors duration-150 hover:bg-vm-raised"
                  >
                    <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                      <ArrowLeft size={11} /> {t("Back")}
                    </span>
                    <span className="mt-1.5 block text-[13px] text-vm-ink">
                      {t("Developer quickstart")}
                    </span>
                  </Link>
                )}
                {next ? (
                  <Link
                    to={`/docs/${next.slug}`}
                    className="bg-vm-panel p-4 text-right transition-colors duration-150 hover:bg-vm-raised"
                  >
                    <span className="flex items-center justify-end gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                      {t("Next")} <ArrowRight size={11} />
                    </span>
                    <span className="mt-1.5 block text-[13px] text-vm-ink">{next.title}</span>
                  </Link>
                ) : (
                  <Link
                    to="/contact"
                    className="bg-vm-panel p-4 text-right transition-colors duration-150 hover:bg-vm-raised"
                  >
                    <span className="flex items-center justify-end gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                      {t("Next")} <ArrowRight size={11} />
                    </span>
                    <span className="mt-1.5 block text-[13px] text-vm-ink">
                      {t("Talk to the team")}
                    </span>
                  </Link>
                )}
              </nav>
            </article>
          </div>
        </div>
      </section>

      {zoomed && <FigureLightbox figure={zoomed} onClose={closeZoom} />}
    </>
  );
}
