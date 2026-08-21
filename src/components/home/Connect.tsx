import { motion } from "framer-motion";
import { channels } from "./content";
import { Star } from "./Star";

export function Connect() {
  return (
    <section className="relative overflow-hidden bg-navy px-6 py-24 md:px-14">
      <div className="mx-auto w-full max-w-[1400px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="display text-[clamp(2rem,5vw,4.25rem)] text-parchment">
            Connect with us
          </h2>
          <p className="eyebrow">Eight channels &middot; one community</p>
        </div>

        <div className="mt-14 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {channels.map((channel, i) => (
            <motion.a
              key={channel.name}
              href={channel.href}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.04 }}
              className="group relative bg-navy-deep p-8 transition-colors hover:bg-card"
            >
              <Star className="h-5 w-5 text-brass-dim transition-colors group-hover:text-flag-red" />
              <p className="display mt-8 text-2xl text-parchment">{channel.name}</p>
              <p className="mt-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
                {channel.label}
              </p>
              <span
                className="absolute bottom-8 right-8 text-brass opacity-0 transition-all duration-300 group-hover:opacity-100"
                aria-hidden="true"
              >
                &rarr;
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
