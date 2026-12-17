import type { ReactNode } from "react";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}

export function SectionHeading({ eyebrow, title, description, children }: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-[52ch]">
        {eyebrow && (
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-vm-faint">
            {eyebrow}
          </p>
        )}
        <h2
          data-font-role="section-h2"
          className="mt-3 text-vm-ink"
        >
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-[15px] leading-relaxed text-vm-dim md:text-[16px]">
            {description}
          </p>
        )}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}
