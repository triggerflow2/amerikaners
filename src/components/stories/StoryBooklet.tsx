import { motion } from "framer-motion";
import type { PublicStoryCard } from "@/lib/stories";
import { timePeriodLabels } from "./labels";

const rotations = [-1.6, 0.9, -0.6, 1.4, -1.1, 1.8];
const offsets = ["", "lg:mt-10", "lg:mt-4", "lg:mt-12", "lg:mt-2", "lg:mt-8"];

export function StoryBooklet({
  card,
  index,
  onOpen,
}: {
  card: PublicStoryCard;
  index: number;
  onOpen: (id: number) => void;
}) {
  const rotate = rotations[index % rotations.length];

  const journey = [
    card.origin_city || card.origin_province,
    card.destination_country
      ? `→ ${[card.destination_place, card.destination_country].filter(Boolean).join(", ")}`
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <motion.button
      type="button"
      onClick={() => onOpen(card.id)}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: 0.55,
        delay: Math.min((index % 3) * 0.07, 0.2),
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ rotate: 0, y: -10 }}
      style={{ rotate: rotate ?? 0 }}
      className={`booklet-spine booklet group relative w-full bg-parchment p-8 pl-11 text-left text-navy-deep shadow-panel transition-shadow hover:shadow-glow-red ${offsets[index % offsets.length]}`}
      aria-label={`Read "${card.title}"`}
    >
      <p className="font-mono text-[0.58rem] uppercase tracking-[0.22em] text-navy-deep/55">
        {card.story_types.slice(0, 2).join(" · ") || "A community story"}
        {timePeriodLabels[card.time_period ?? ""]
          ? ` · ${timePeriodLabels[card.time_period ?? ""]}`
          : ""}
      </p>
      <h3 className="display mt-4 line-clamp-3 text-2xl leading-tight text-navy-deep">
        {card.title}
      </h3>
      <div className="my-4 h-px w-16 bg-flag-red" aria-hidden="true" />
      <p className="line-clamp-4 text-sm leading-relaxed text-navy-deep/80">{card.excerpt}</p>
      <div className="mt-6 flex items-end justify-between gap-3 border-t border-navy-deep/15 pt-4">
        <span className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-navy-deep/60">
          {card.byline}
        </span>
        {journey && (
          <span className="truncate font-mono text-[0.55rem] uppercase tracking-[0.14em] text-flag-red">
            {journey}
          </span>
        )}
      </div>
    </motion.button>
  );
}
