import { motion } from "framer-motion";
import heroFlag from "@/assets/hero-flag.jpg";
import { StarField } from "./StarField";
import { Star } from "./Star";

const rise = {
  hidden: { opacity: 0, y: 28 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, delay: 0.1 + i * 0.09, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export function Hero() {
  return (
    <header className="noise relative isolate min-h-[100svh] overflow-hidden">
      <img
        src={heroFlag}
        alt="A weathered American flag lit by warm side light"
        width={1600}
        height={1200}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        className="absolute inset-0"
        style={{ background: "var(--gradient-hero-veil)" }}
        aria-hidden="true"
      />
      <StarField className="opacity-70" />

      {/* left stripe rail */}
      <div
        className="stripe-rail absolute left-0 top-0 hidden h-full w-[10px] opacity-70 md:block"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1400px] flex-col justify-between px-6 pb-10 pt-8 md:px-14">
        <nav className="flex items-center justify-between">
          <span className="flex items-center gap-3">
            <Star className="h-5 w-5 text-flag-red" />
            <span className="display text-xl tracking-[0.22em] text-parchment">
              Amerikaners
            </span>
          </span>
          <span className="eyebrow hidden md:inline">Est. 2025 &middot; ZA &rarr; USA</span>
        </nav>

        <div className="max-w-5xl py-16">
          <motion.p
            variants={rise}
            custom={0}
            initial="hidden"
            animate="show"
            className="eyebrow"
          >
            Amerikaners &mdash; Afrikaans for Americans
          </motion.p>

          <h1 className="mt-6 overflow-hidden">
            <motion.span
              variants={rise}
              custom={1}
              initial="hidden"
              animate="show"
              className="display block text-[clamp(3rem,11vw,9.5rem)] text-parchment"
            >
              South Africa&rsquo;s
            </motion.span>
            <motion.span
              variants={rise}
              custom={2}
              initial="hidden"
              animate="show"
              className="display block text-[clamp(3rem,11vw,9.5rem)] text-flag-red"
              style={{
                WebkitTextStroke: "1px color-mix(in oklab, var(--parchment) 35%, transparent)",
              }}
            >
              Resource for
            </motion.span>
            <motion.span
              variants={rise}
              custom={3}
              initial="hidden"
              animate="show"
              className="display block text-[clamp(3rem,11vw,9.5rem)] text-parchment"
            >
              Resettlement
            </motion.span>
            <motion.span
              variants={rise}
              custom={4}
              initial="hidden"
              animate="show"
              className="display mt-2 block text-[clamp(1.25rem,3vw,2.5rem)] tracking-[0.4em] text-brass"
            >
              in America
            </motion.span>
          </h1>

          <motion.div
            variants={rise}
            custom={5}
            initial="hidden"
            animate="show"
            className="mt-10 flex flex-col items-start gap-6 sm:flex-row sm:items-center"
          >
            <a
              href="#usrap"
              className="cut-tl group relative inline-flex items-center gap-4 bg-flag-red px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5"
              style={{ boxShadow: "var(--shadow-glow-red)" }}
            >
              Start Here
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                &rarr;
              </span>
            </a>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              An official referring partner for the U.S. Refugee Admissions Program. Free
              access, always &mdash; no fees, no favours.
            </p>
          </motion.div>
        </div>

        <div className="flex items-end justify-between">
          <span className="eyebrow">Scroll</span>
          <div className="brass-rule w-1/2 max-w-md" aria-hidden="true" />
        </div>
      </div>
    </header>
  );
}
