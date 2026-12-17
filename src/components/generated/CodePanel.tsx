import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { CodeSample } from "../../data/siteContent";
import { useI18n } from "../../lib/i18n";

interface CodePanelProps {
  samples: CodeSample[];
}

export function CodePanel({ samples }: CodePanelProps) {
  const { t } = useI18n();
  const [activeId, setActiveId] = useState(samples[0]?.id ?? "");
  const [copied, setCopied] = useState(false);
  const active = samples.find((sample) => sample.id === activeId) ?? samples[0];

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    if (!active) return;
    try {
      await navigator.clipboard.writeText(active.code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  if (!active) return null;

  return (
    <div className="overflow-hidden rounded-panel border border-vm-line bg-vm-panel shadow-elevation-panel">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vm-line px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          {samples.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => setActiveId(sample.id)}
              className={`rounded-control px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors duration-150 ${
                sample.id === active.id
                  ? "bg-vm-raised text-vm-signal"
                  : "text-vm-faint hover:text-vm-dim"
              }`}
              aria-pressed={sample.id === active.id}
            >
              {sample.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[10px] text-vm-faint sm:inline">
            {active.filename}
          </span>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-control border border-vm-line-strong px-2 py-1 font-mono text-[10px] text-vm-dim transition-colors duration-150 hover:border-vm-signal hover:text-vm-ink"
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
      </div>
      <pre className="overflow-x-auto overflow-y-hidden px-4 py-4 text-[12px] leading-[1.7] text-vm-dim md:text-[13px]">
        <code className="font-mono">{active.code}</code>
      </pre>
    </div>
  );
}
