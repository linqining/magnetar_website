import { Link } from "react-router-dom";
import { footerGroups } from "../../data/siteContent";
import { useI18n } from "../../lib/i18n";

export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-vm-line bg-vm-base">
      <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-[3px] border border-vm-line-strong bg-vm-panel">
                <span className="h-1.5 w-1.5 rounded-full bg-vm-signal" />
              </span>
              <span data-font-role="brand-short-title" className="text-[18px] text-vm-ink">
                MagnetarVM
              </span>
            </Link>
            <p className="mt-4 max-w-[34ch] text-[13px] leading-relaxed text-vm-faint">
              {t(
                "Post-quantum binary-field RV64IM zkVM. Proofs on the endpoint, verification in milliseconds.",
              )}
            </p>
            <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-vm-faint">
              GF(2^128) · 120-bit ZK
            </p>
          </div>

          {footerGroups.map((group) => (
            <div key={group.title}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-vm-faint">
                {t(group.title)}
              </p>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      to={link.href}
                      className="text-[13px] text-vm-dim transition-colors duration-150 hover:text-vm-ink hover:underline hover:underline-offset-4"
                    >
                      {t(link.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-vm-line pt-6 text-[11px] leading-relaxed text-vm-faint md:flex-row md:items-center md:justify-between">
          <p className="font-mono">
            {t("Dual-licensed MIT OR Apache-2.0 · MosaicPCS · Ligerito · Twist & Shout · GKR")}
          </p>
          <p className="font-mono">
            {t("© 2026 MagnetarVM · All performance figures carry their conditions")}
          </p>
        </div>
      </div>
    </footer>
  );
}
