import { motion } from "framer-motion";
import { Star } from "./Star";

export function PartnerBand() {
  return (
    <section id="usrap" className="relative overflow-hidden bg-navy-deep px-6 py-24 md:px-14">
      <div className="star-field pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative mx-auto grid w-full max-w-[1400px] gap-12 lg:grid-cols-[1.15fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="eyebrow">Official standing</p>
          <h2 className="display mt-5 text-[clamp(2rem,5vw,4rem)] text-parchment">
            An official referring partner for{" "}
            <span className="text-flag-red">USRAP</span>
          </h2>
          <div className="brass-rule mt-8 max-w-xs" aria-hidden="true" />
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Amerikaners is an official referring partner for the U.S. Refugee Admissions
            Program. Access to the USRAP is free, and Amerikaners does not charge applicants
            for services.
          </p>
          <a
            href="https://www.amerikaners.com/refugee-resources/"
            className="mt-10 inline-flex items-center gap-3 border-b border-brass pb-1 font-mono text-xs uppercase tracking-[0.24em] text-brass transition-colors hover:text-parchment"
          >
            Refugee resources
            <span aria-hidden="true">&rarr;</span>
          </a>
        </motion.div>

        <motion.aside
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="cut-panel relative bg-card p-9"
          style={{ boxShadow: "var(--shadow-panel)" }}
        >
          <div className="stripe-band absolute left-0 top-0 h-1.5 w-full" aria-hidden="true" />
          <span className="flex items-center gap-3">
            <Star className="h-6 w-6 text-flag-red" />
            <span className="eyebrow text-flag-red">Fraud warning</span>
          </span>
          <p className="mt-6 text-2xl leading-tight text-parchment">
            No one should pay any fees or favours to gain access to the program.
          </p>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            Beware of any scams or potential exploitation. If someone asks you for money,
            documents, or favours in exchange for access, report it.
          </p>
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSeKPPUhgp5UNGWAKCPGuGizXeEIqpD1EteJNj1AxeoNaTYXvA/viewform"
            className="mt-8 inline-flex bg-secondary px-6 py-3 font-mono text-[0.7rem] uppercase tracking-[0.22em] text-parchment transition-colors hover:bg-flag-red"
          >
            Report fraud
          </a>
        </motion.aside>
      </div>
    </section>
  );
}
