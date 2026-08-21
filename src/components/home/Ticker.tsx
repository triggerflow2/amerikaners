import { motion } from "framer-motion";
import { tickerItems } from "./content";
import { Star } from "./Star";

export function Ticker() {
  const loop = [...tickerItems, ...tickerItems];

  return (
    <div className="relative overflow-hidden border-y border-border bg-navy py-4">
      <motion.div
        className="flex w-max items-center gap-10 whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 34, repeat: Infinity, ease: "linear" }}
      >
        {loop.map((item, i) => (
          <span key={i} className="flex items-center gap-10">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.3em] text-parchment/80">
              {item}
            </span>
            <Star className="h-3 w-3 shrink-0 text-flag-red" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
