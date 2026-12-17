import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "../../hooks/use-reduced-motion";

interface MetricCounterProps {
  value: number;
  unit: string;
  label: string;
  condition: string;
}

export function MetricCounter({ value, unit, label, condition }: MetricCounterProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setStarted(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    if (reduced) {
      setDisplay(value);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [started, reduced, value]);

  return (
    <div ref={ref} className="group relative p-5 md:p-6">
      <div className="flex items-baseline gap-1.5">
        <span className="font-mono text-[32px] font-bold leading-none text-vm-signal md:text-[40px]">
          {display}
        </span>
        <span className="font-mono text-[13px] text-vm-faint">{unit}</span>
      </div>
      <p className="mt-2.5 text-[14px] leading-snug text-vm-ink">{label}</p>
      <p className="mt-2 font-mono text-[10px] leading-relaxed text-vm-faint">{condition}</p>
      <p className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-vm-line-strong opacity-0 transition-opacity duration-150 group-hover:opacity-100" />
    </div>
  );
}
