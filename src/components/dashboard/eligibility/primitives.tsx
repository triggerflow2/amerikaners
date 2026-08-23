import type { ReactNode } from "react";

export function ChoiceGroup<T extends string>({
  name,
  label,
  options,
  value,
  onChange,
}: {
  name: string;
  label?: string;
  options: { value: T; label: string; hint?: string }[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      {label && <legend className="eyebrow mb-5">{label}</legend>}
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((opt) => {
          const selected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={opt.label}
              onClick={() => onChange(opt.value)}
              className={`group relative border p-5 text-left transition-colors ${
                selected
                  ? "border-flag-red bg-navy"
                  : "border-border bg-navy-deep hover:border-brass-dim"
              }`}
            >
              <span className="flex items-center justify-between gap-3">
                <span
                  className={`text-sm leading-snug ${selected ? "text-parchment" : "text-muted-foreground group-hover:text-parchment"}`}
                >
                  {opt.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 shrink-0 rotate-45 transition-colors ${
                    selected ? "bg-flag-red" : "bg-border group-hover:bg-brass-dim"
                  }`}
                />
              </span>
              {opt.hint && (
                <span className="mt-2 block font-mono text-[0.6rem] uppercase tracking-[0.14em] text-brass-dim">
                  {opt.hint}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function ChipMulti({
  label,
  options,
  values,
  onChange,
}: {
  label: string;
  options: string[];
  values: string[];
  onChange: (values: string[]) => void;
}) {
  const toggle = (opt: string) => {
    onChange(values.includes(opt) ? values.filter((v) => v !== opt) : [...values, opt]);
  };

  return (
    <fieldset>
      <legend className="eyebrow mb-5">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const selected = values.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              role="checkbox"
              aria-checked={selected}
              onClick={() => toggle(opt)}
              className={`border px-4 py-2.5 font-mono text-[0.65rem] uppercase tracking-[0.14em] transition-colors ${
                selected
                  ? "border-flag-red bg-flag-red/15 text-parchment"
                  : "border-border bg-navy-deep text-muted-foreground hover:border-brass-dim hover:text-parchment"
              }`}
            >
              {selected && <span className="mr-2 text-flag-red">✓</span>}
              {opt}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export const inputClass =
  "w-full border border-border bg-navy-deep px-4 py-3 text-sm text-parchment placeholder:text-muted-foreground focus:border-brass focus:outline-none";

export function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-2 block font-mono text-[0.65rem] uppercase tracking-[0.24em] text-brass"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

export function StepShell({
  step,
  total,
  title,
  intro,
  children,
}: {
  step: number;
  total: number;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section>
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-brass-dim">
        Step {String(step).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </p>
      <h2 className="display mt-4 text-3xl text-parchment md:text-4xl">{title}</h2>
      {intro && (
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">{intro}</p>
      )}
      <div
        className="mt-3 h-px w-full max-w-md"
        style={{ background: "var(--gradient-brass-rule)" }}
        aria-hidden="true"
      />
      <div className="mt-8">{children}</div>
    </section>
  );
}
