import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { usePrefersReducedMotion } from "../../hooks/use-reduced-motion";
import type { Stage } from "../../data/siteContent";
import { useI18n } from "../../lib/i18n";

interface ProvingPipelineProps {
  nodes: Pick<Stage, "id" | "index" | "name" | "meta">[];
  compact?: boolean;
}

export function ProvingPipeline({ nodes, compact = false }: ProvingPipelineProps) {
  const { t } = useI18n();
  const reduced = usePrefersReducedMotion();
  const [completed, setCompleted] = useState(0);

  useEffect(() => {
    if (reduced) {
      setCompleted(nodes.length);
      return;
    }
    const timers = [
      window.setTimeout(() => setCompleted(1), 550),
      window.setTimeout(() => setCompleted(2), 1350),
      window.setTimeout(() => setCompleted(3), 2250),
      window.setTimeout(() => setCompleted(4), 3150),
      window.setTimeout(() => setCompleted(nodes.length), 3950),
    ];
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [nodes.length, reduced]);

  const accepted = completed >= nodes.length;

  return (
    <div
      className={`rounded-panel border border-vm-line bg-vm-panel shadow-elevation-panel ${
        compact ? "p-4" : "p-4 md:p-6"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-vm-faint">
          {t("Proving pipeline")}
        </span>
        <span className="rounded-chip border border-vm-line px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-vm-faint">
          {t("EXAMPLE")}
        </span>
      </div>

      <ol className="relative mt-5 grid grid-cols-1 gap-0 md:grid-cols-5">
        {nodes.map((node, index) => {
          const done = index < completed;
          const current = index === completed && !accepted;
          const finalVerified = accepted && index === nodes.length - 1;

          const dotClass = finalVerified
            ? "bg-vm-verified shadow-[0_0_0_3px_rgba(75,211,160,0.14)]"
            : done
              ? "bg-vm-signal"
              : current
                ? "bg-vm-signal shadow-[0_0_0_3px_rgba(245,176,74,0.16)]"
                : "bg-vm-line-strong";

          return (
            <li
              key={node.id}
              className={`relative flex gap-3 pl-6 md:block md:px-2 md:pb-3 md:pl-0 md:pt-7 ${
                index === nodes.length - 1 ? "" : "pb-5"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute left-[3px] top-2 h-full w-px md:hidden ${
                  done ? "bg-vm-signal/50" : "bg-vm-line"
                }`}
              />
              <span
                aria-hidden="true"
                className={`absolute left-0 top-[7px] hidden h-px w-full md:block ${
                  done ? "bg-vm-signal/60" : "bg-vm-line"
                }`}
              />
              <span
                aria-hidden="true"
                className={`absolute left-0 top-1.5 h-2 w-2 rounded-[1px] transition-colors duration-200 md:top-[4px] ${dotClass}`}
              />
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                {node.index}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[13px] font-medium text-vm-ink">
                {node.name}
                {finalVerified && <Check size={13} className="text-vm-verified" strokeWidth={3} />}
              </p>
              <p className="mt-1 truncate font-mono text-[10px] text-vm-faint">{node.meta}</p>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-vm-line pt-3 font-mono text-[10px] text-vm-faint">
        <span>{t("trace 6,360 cycles · proof 640 KiB")}</span>
        <span className={accepted ? "text-vm-verified" : "text-vm-signal"}>
          {accepted ? t("verify · accepted") : t("proving · in progress")}
        </span>
      </div>
    </div>
  );
}
