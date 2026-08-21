import { Star } from "./Star";

export function SiteFooter() {
  return (
    <footer className="bg-navy-deep">
      <div className="stripe-band h-2 w-full" aria-hidden="true" />
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-8 px-6 py-14 md:flex-row md:items-end md:justify-between md:px-14">
        <div>
          <span className="flex items-center gap-3">
            <Star className="h-5 w-5 text-flag-red" />
            <span className="display text-3xl tracking-[0.18em] text-parchment">
              Amerikaners
            </span>
          </span>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            Afrikaans for Americans. An informational resource for South Africans seeking
            resettlement in the United States.
          </p>
        </div>
        <div className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-brass-dim md:text-right">
          <p>Access to the USRAP is free</p>
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSeKPPUhgp5UNGWAKCPGuGizXeEIqpD1EteJNj1AxeoNaTYXvA/viewform"
            className="mt-2 inline-block text-brass transition-colors hover:text-parchment"
          >
            Report fraud &rarr;
          </a>
        </div>
      </div>
    </footer>
  );
}
