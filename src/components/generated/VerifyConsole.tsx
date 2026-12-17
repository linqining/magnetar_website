import { useEffect, useRef, useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { usePrefersReducedMotion } from "../../hooks/use-reduced-motion";
import { useI18n } from "../../lib/i18n";

interface VerifyStep {
  label: string;
  detail: string;
}

interface VerifyConsoleProps {
  steps: VerifyStep[];
  tamperSteps: VerifyStep[];
}

type Line = { kind: "ok" | "reject" | "note"; text: string };
type Phase = "idle" | "running" | "accepted" | "rejected";

export function VerifyConsole({ steps, tamperSteps }: VerifyConsoleProps) {
  const { t } = useI18n();
  const reduced = usePrefersReducedMotion();
  const [lines, setLines] = useState<Line[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  const run = (tamper: boolean) => {
    clearTimers();
    setLines([]);
    setPhase("running");
    const sequence = tamper ? tamperSteps : steps;
    const rejectAt = tamper ? 1 : -1;

    const emit = (index: number) => {
      if (index > 0) {
        const previous = sequence[index - 1];
        setLines((current) => [
          ...current,
          {
            kind: index - 1 === rejectAt ? "reject" : "ok",
            text: `${previous.label} — ${previous.detail}`,
          },
        ]);
      }
      if (index === sequence.length) {
        const rejected = tamper;
        setLines((current) => [
          ...current,
          {
            kind: rejected ? "reject" : "ok",
            text: rejected
              ? t("verdict: REJECTED — flipped bit changes the commitment digest")
              : t("verdict: ACCEPTED — proof binds the public input to the committed state"),
          },
        ]);
        setPhase(rejected ? "rejected" : "accepted");
      }
    };

    if (reduced) {
      const all: Line[] = sequence.map((step, index) => ({
        kind: index === rejectAt ? "reject" : "ok",
        text: `${step.label} — ${step.detail}`,
      }));
      all.push({
        kind: tamper ? "reject" : "ok",
        text: tamper
          ? t("verdict: REJECTED — flipped bit changes the commitment digest")
          : t("verdict: ACCEPTED — proof binds the public input to the committed state"),
      });
      setLines(all);
      setPhase(tamper ? "rejected" : "accepted");
      return;
    }

    for (let index = 0; index <= sequence.length; index += 1) {
      const timer = window.setTimeout(() => emit(index), 130 + index * 260);
      timers.current.push(timer);
    }
  };

  const busy = phase === "running";

  return (
    <div className="overflow-hidden rounded-panel border border-vm-line bg-vm-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-vm-line px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-vm-faint">
          {t("browser verifier · wasm · local execution")}
        </span>
        <span className="font-mono text-[10px] text-vm-faint">{t("no network requests")}</span>
      </div>

      <div className="border-b border-vm-line p-4 md:p-5">
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => run(false)}
            disabled={busy}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-control bg-vm-signal px-4 text-[13px] font-medium text-[#0A0C0F] transition-colors duration-150 hover:bg-vm-signal-deep disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ShieldCheck size={15} strokeWidth={2.4} />
            {t("Verify sample proof")}
          </button>
          <button
            type="button"
            onClick={() => run(true)}
            disabled={busy}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-control border border-vm-line-strong px-4 text-[13px] font-medium text-vm-ink transition-colors duration-150 hover:border-vm-rejected hover:text-vm-rejected disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ShieldAlert size={15} strokeWidth={2.2} />
            {t("Flip one byte, verify again")}
          </button>
        </div>
      </div>

      <div className="min-h-[236px] bg-vm-base px-4 py-4 md:px-5">
        {lines.length === 0 && (
          <p className="font-mono text-[12px] leading-[1.9] text-vm-faint">
            {t("[idle] 120-bit ZK proof loaded from the page bundle · rollup-batch sample")}
            <br />
            {t("[idle] verifier compiled to WASM · no trusted setup · runs in this tab")}
          </p>
        )}
        <ul className="space-y-1.5">
          {lines.map((line, index) => (
            <li
              key={`${line.text}-${index}`}
              className="flex gap-2 font-mono text-[11px] leading-relaxed md:text-[12px]"
            >
              <span
                className={
                  line.kind === "reject"
                    ? "shrink-0 text-vm-rejected"
                    : line.kind === "ok"
                      ? "shrink-0 text-vm-verified"
                      : "shrink-0 text-vm-faint"
                }
              >
                [{line.kind}]
              </span>
              <span
                className={
                  line.text.startsWith("verdict") || line.text.startsWith("判定")
                    ? line.kind === "reject"
                      ? "font-bold text-vm-rejected"
                      : "font-bold text-vm-verified"
                    : "text-vm-dim"
                }
              >
                {line.text}
              </span>
            </li>
          ))}
        </ul>
        {phase === "running" && (
          <p className="mt-2 font-mono text-[11px] text-vm-faint">
            {t("[run] verifying · ")}{" "}
            <span className="text-vm-signal">{t("working")}</span>
          </p>
        )}
      </div>
    </div>
  );
}
