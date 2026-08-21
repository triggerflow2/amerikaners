import { motion } from "framer-motion";
import { notices } from "./content";

export function Notices() {
  return (
    <section className="relative bg-navy px-6 py-24 md:px-14">
      <div className="mx-auto w-full max-w-[1400px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Primary sources</p>
            <h2 className="display mt-4 text-[clamp(2rem,5vw,4.25rem)] text-parchment">
              Official notices
            </h2>
          </div>
          <p className="max-w-xs font-mono text-[0.7rem] uppercase leading-relaxed tracking-[0.2em] text-muted-foreground">
            Straight from governments and missions. No interpretation.
          </p>
        </div>

        <ul className="mt-14">
          {notices.map((notice, i) => (
            <motion.li
              key={notice.href}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="group border-t border-border"
            >
              <a
                href={notice.href}
                className="grid items-baseline gap-3 py-7 transition-colors md:grid-cols-[7rem_1fr_11rem] md:gap-8"
              >
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-brass-dim">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="block">
                  {notice.tag && (
                    <span className="mb-3 inline-block bg-flag-red px-2 py-1 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-parchment">
                      {notice.tag}
                    </span>
                  )}
                  <span className="block text-xl leading-snug text-parchment transition-colors group-hover:text-brass md:text-2xl">
                    {notice.title}
                  </span>
                </span>
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted-foreground md:text-right">
                  {notice.source}
                  <span className="mt-1 block text-brass-dim">{notice.date}</span>
                </span>
              </a>
            </motion.li>
          ))}
        </ul>
        <div className="border-t border-border" aria-hidden="true" />
      </div>
    </section>
  );
}
