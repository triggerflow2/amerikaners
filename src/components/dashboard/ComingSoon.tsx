import { Star } from "../home/Star";

export function ComingSoon({ section }: { section: string }) {
  return (
    <div>
      <span className="flex items-center gap-3">
        <Star className="h-5 w-5 text-flag-red" />
        <span className="eyebrow">My account</span>
      </span>
      <h1 className="display mt-5 text-[clamp(2rem,5vw,4rem)] text-parchment">{section}</h1>
      <div className="brass-rule mt-8 max-w-xs" aria-hidden="true" />
      <div
        className="cut-panel relative mt-12 bg-card p-9"
        style={{ boxShadow: "var(--shadow-panel)" }}
      >
        <div className="stripe-band absolute left-0 top-0 h-1.5 w-full" aria-hidden="true" />
        <p className="text-2xl leading-tight text-parchment">This section is on its way.</p>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground">
          We&rsquo;re building this part of your dashboard now. Start with{" "}
          <span className="font-mono text-brass">My Eligibility</span> &mdash; it feeds everything
          that follows.
        </p>
      </div>
    </div>
  );
}
