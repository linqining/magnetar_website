import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Copy } from "lucide-react";
import { PageMeta } from "../components/common/PageMeta";
import { getContactContent } from "../data/siteContent";
import { useI18n } from "../lib/i18n";

interface FormValues {
  name: string;
  email: string;
  company: string;
  message: string;
}

const emptyValues: FormValues = { name: "", email: "", company: "", message: "" };

export default function Contact() {
  const { t, localize } = useI18n();
  const [rawData, setRawData] = useState<Awaited<ReturnType<typeof getContactContent>> | null>(
    null,
  );
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [interests, setInterests] = useState<string[]>([]);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    getContactContent().then((content) => {
      if (alive) setRawData(content);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const data = useMemo(() => (rawData ? localize(rawData) : null), [rawData, localize]);

  if (!data) return <div className="min-h-[70vh]" />;

  const toggleInterest = (interest: string) => {
    setInterests((current) =>
      current.includes(interest)
        ? current.filter((item) => item !== interest)
        : [...current, interest],
    );
  };

  const validate = () => {
    const next: Partial<Record<keyof FormValues, string>> = {};
    if (!values.name.trim()) next.name = t("Enter a name so we know who to reply to.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim()))
      next.email = t("Enter a work email address, for example name@company.com.");
    if (values.message.trim().length < 10)
      next.message = t("Add a sentence about your workload or question (10 characters minimum).");
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
  };

  const summary = [
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    values.company ? `Company: ${values.company}` : "",
    interests.length ? `Interests: ${interests.join(", ")}` : "",
    "",
    values.message,
  ]
    .filter(Boolean)
    .join("\n");

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const fieldClass = (field: keyof FormValues) =>
    `mt-1.5 w-full rounded-control border bg-vm-base px-3 py-2.5 text-[14px] text-vm-ink outline-none transition-colors duration-150 placeholder:text-vm-faint focus:border-vm-signal focus:ring-2 focus:ring-vm-signal/20 ${
      errors[field] ? "border-vm-rejected" : "border-vm-line"
    }`;

  return (
    <>
      <PageMeta
        title="Contact — book a technical call with MagnetarVM"
        description="Technical selection, cost modelling or integration support. Tell us the workload shape and we run it against the same benchmark harness published on this site."
        keywords={["zkVM contact", "technical call", "zkVM cost estimate"]}
      />

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-6 md:py-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-vm-faint">
            {t("Contact")}
          </p>
          <h1
            data-font-role="page-h1"
            className="mt-4 max-w-[24ch] text-vm-ink"
          >
            {t("Bring a workload, leave with numbers")}
          </h1>
          <p className="mt-5 max-w-[60ch] text-[15px] leading-[1.7] text-vm-dim md:text-[16px]">
            {t(
              "The call is technical: proof shape, memory budget, verification target and the cost model behind them. No deck, no generic demo.",
            )}
          </p>
        </div>
      </section>

      <section className="border-b border-vm-line">
        <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-6 md:py-16">
          <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr]">
            <div>
              {submitted ? (
                <div className="rounded-panel border border-vm-line bg-vm-panel p-6">
                  <div className="flex items-center gap-2">
                    <Check size={18} className="text-vm-verified" strokeWidth={3} />
                    <p className="text-[16px] text-vm-ink">{t("Your request is ready to send")}</p>
                  </div>
                  <p className="mt-3 text-[13px] leading-relaxed text-vm-dim">
                    {t(
                      "This site is a static build: the form validates locally and does not store or transmit anything. Copy the summary below into your own mail client or share it on the call.",
                    )}
                  </p>
                  <pre className="mt-4 max-h-64 overflow-auto rounded-control border border-vm-line bg-vm-base p-4 font-mono text-[11px] leading-relaxed text-vm-dim">
                    {summary}
                  </pre>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={copySummary}
                      className="inline-flex h-10 items-center gap-2 rounded-control bg-vm-signal px-3.5 text-[12px] font-medium text-[#0A0C0F] transition-colors duration-150 hover:bg-vm-signal-deep"
                    >
                      {copied ? <Check size={13} strokeWidth={3} /> : <Copy size={13} />}
                      {copied ? t("Copied") : t("Copy what you wrote")}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setValues(emptyValues);
                        setInterests([]);
                        setErrors({});
                      }}
                      className="inline-flex h-10 items-center rounded-control border border-vm-line-strong px-3.5 text-[12px] text-vm-ink transition-colors duration-150 hover:border-vm-signal"
                    >
                      {t("Start again")}
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={onSubmit}
                  noValidate
                  className="rounded-panel border border-vm-line bg-vm-panel p-5 md:p-6"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                        {t("Name")}
                      </span>
                      <input
                        type="text"
                        value={values.name}
                        onChange={(event) => setValues({ ...values, name: event.target.value })}
                        placeholder={t("Ada Lovelace")}
                        className={fieldClass("name")}
                        aria-invalid={Boolean(errors.name)}
                      />
                      {errors.name && (
                        <span className="mt-1.5 block text-[11px] text-vm-rejected">{errors.name}</span>
                      )}
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                        {t("Work email")}
                      </span>
                      <input
                        type="email"
                        value={values.email}
                        onChange={(event) => setValues({ ...values, email: event.target.value })}
                        placeholder="name@company.com"
                        className={fieldClass("email")}
                        aria-invalid={Boolean(errors.email)}
                      />
                      {errors.email && (
                        <span className="mt-1.5 block text-[11px] text-vm-rejected">{errors.email}</span>
                      )}
                    </label>
                  </div>

                  <label className="mt-4 block">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                      {t("Company or project")}
                    </span>
                    <input
                      type="text"
                      value={values.company}
                      onChange={(event) => setValues({ ...values, company: event.target.value })}
                      placeholder={t("Optional")}
                      className={fieldClass("company")}
                    />
                  </label>

                  <fieldset className="mt-5">
                    <legend className="font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                      {t("What are you working on")}
                    </legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {data.contactInterests.map((interest) => {
                        const selected = interests.includes(interest);
                        return (
                          <button
                            key={interest}
                            type="button"
                            onClick={() => toggleInterest(interest)}
                            aria-pressed={selected}
                            className={`rounded-chip border px-3 py-1.5 text-[12px] transition-colors duration-150 ${
                              selected
                                ? "border-vm-signal bg-vm-signal/10 text-vm-ink"
                                : "border-vm-line text-vm-dim hover:border-vm-line-strong"
                            }`}
                          >
                            {interest}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <label className="mt-5 block">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-vm-faint">
                      {t("Workload or question")}
                    </span>
                    <textarea
                      value={values.message}
                      onChange={(event) => setValues({ ...values, message: event.target.value })}
                      rows={4}
                      placeholder={t(
                        "Program shape, expected monthly proof volume, where verification happens...",
                      )}
                      className={`${fieldClass("message")} resize-y`}
                      aria-invalid={Boolean(errors.message)}
                    />
                    {errors.message && (
                      <span className="mt-1.5 block text-[11px] text-vm-rejected">{errors.message}</span>
                    )}
                  </label>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="inline-flex h-11 items-center gap-2 rounded-control bg-vm-signal px-4 text-[13px] font-medium text-[#0A0C0F] transition-colors duration-150 hover:bg-vm-signal-deep"
                    >
                      {t("Review request")} <ArrowRight size={14} />
                    </button>
                    <span className="font-mono text-[10px] text-vm-faint">
                      {t("validated locally · nothing is sent or stored")}
                    </span>
                  </div>
                </form>
              )}
            </div>

            <aside className="space-y-4">
              <div className="rounded-panel border border-vm-line bg-vm-panel p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                  {t("Good reasons to write")}
                </p>
                <ul className="mt-4 space-y-3">
                  {[
                    "Selection: comparing zkVMs for a specific program",
                    "Cost: monthly proof volume and the memory budget it needs",
                    "Integration: WASM verification or on-chain settlement",
                  ].map((item) => (
                    <li key={item} className="flex gap-2.5 text-[13px] leading-relaxed text-vm-dim">
                      <span className="mt-[7px] h-3 w-0.5 shrink-0 bg-vm-signal" />
                      {t(item)}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-panel border border-vm-line bg-vm-panel p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                  {t("Other channels")}
                </p>
                <ul className="mt-4 space-y-3">
                  {data.contactChannels.map((channel) => (
                    <li key={channel.label} className="flex items-baseline justify-between gap-3">
                      <span className="text-[12px] text-vm-dim">{channel.label}</span>
                      <span className="font-mono text-[10px] text-vm-faint">{channel.value}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 font-mono text-[10px] leading-relaxed text-vm-faint">
                  {t("Addresses are not published yet. They will appear here once confirmed.")}
                </p>
              </div>

              <div className="rounded-panel border border-vm-line bg-vm-panel p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vm-faint">
                  {t("Before the call")}
                </p>
                <div className="mt-3 space-y-2">
                  <Link
                    to="/benchmarks"
                    className="flex items-center justify-between text-[12px] text-vm-dim transition-colors duration-150 hover:text-vm-ink"
                  >
                    {t("Benchmark method")} <ArrowRight size={13} />
                  </Link>
                  <Link
                    to="/why-magnetar#estimator"
                    className="flex items-center justify-between text-[12px] text-vm-dim transition-colors duration-150 hover:text-vm-ink"
                  >
                    {t("Cost model")} <ArrowRight size={13} />
                  </Link>
                  <Link
                    to="/developers"
                    className="flex items-center justify-between text-[12px] text-vm-dim transition-colors duration-150 hover:text-vm-ink"
                  >
                    {t("Integration docs")} <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
