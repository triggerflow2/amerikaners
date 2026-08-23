import { useRef } from "react";
import { motion } from "framer-motion";
import news1 from "@/assets/news-1.jpg";
import news2 from "@/assets/news-2.jpg";
import news3 from "@/assets/news-3.jpg";
import news4 from "@/assets/news-4.jpg";
import news5 from "@/assets/news-5.jpg";

const stories = [
  {
    image: news1,
    alt: "Dry South African farmland at dusk beside a distant fence line",
    title: "People illegally occupied land in a South African city",
    excerpt:
      "Families and businesses in the Ruimsig suburb of Mogale City are increasingly distressed by ongoing illegal occupation.",
    date: "20 August 2026",
  },
  {
    image: news2,
    alt: "Columned government building beneath dramatic clouds",
    title: "No white businesses welcome for state contracts below R20 million",
    excerpt:
      "Draft procurement regulations would require 100% black ownership for contracts below R20 million.",
    date: "21 August 2026",
  },
  {
    image: news3,
    alt: "Aircraft wing above golden clouds at sunset",
    title: "Stories from families who have already made the journey",
    excerpt:
      "First-hand accounts of arrival, paperwork, work permits and the first winter in America.",
    date: "19 August 2026",
  },
  {
    image: news4,
    alt: "The American flag waving against a clear sky",
    title: "USRAP interviews continue at the U.S. Mission in Pretoria",
    excerpt:
      "Applicants report steady scheduling progress, with technical issues from last month largely resolved.",
    date: "18 August 2026",
  },
  {
    image: news5,
    alt: "An aerial view of an American city street",
    title: "Settlement agencies expand support in five new states",
    excerpt:
      "Reception and placement services extend to communities seeing growing arrivals from South Africa.",
    date: "17 August 2026",
  },
];

export function LatestNews() {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (dir: 1 | -1) => {
    trackRef.current?.scrollBy({ left: dir * 340, behavior: "smooth" });
  };

  return (
    <section className="bg-navy-deep px-6 py-24 md:px-14">
      <div className="mx-auto w-full max-w-[1400px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="display text-[clamp(2rem,5vw,4.25rem)] text-parchment">
            Latest <span className="text-flag-red">news</span>
          </h2>
          <p className="eyebrow">From South Africa and around the world</p>
        </div>

        {/* Slider controls */}
        <div className="mt-8 flex justify-end gap-2">
          {(
            [
              [-1, "←", "Previous stories"],
              [1, "→", "Next stories"],
            ] as const
          ).map(([dir, glyph, label]) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={() => scrollByAmount(dir)}
              className="border border-border px-4 py-2 font-mono text-sm text-muted-foreground transition-colors hover:border-flag-red hover:text-flag-red"
            >
              {glyph}
            </button>
          ))}
        </div>

        {/* Track */}
        <div
          ref={trackRef}
          className="-mx-6 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 md:-mx-14 md:px-14 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {stories.map((story, i) => (
            <motion.article
              key={story.title}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: 0.55,
                delay: Math.min(i * 0.06, 0.3),
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -5 }}
              className="cut-tl group relative w-[290px] shrink-0 snap-start overflow-hidden bg-card sm:w-[320px]"
            >
              <div className="relative aspect-[16/9] overflow-hidden">
                <img
                  src={story.image}
                  alt={story.alt}
                  loading="lazy"
                  width={640}
                  height={360}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                />
                <div
                  className="stripe-rail absolute right-0 top-0 h-full w-[4px] opacity-80"
                  aria-hidden="true"
                />
              </div>
              <div className="p-6">
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-brass">
                  {story.date}
                </span>
                <h3 className="mt-3 line-clamp-2 text-base leading-snug text-parchment transition-colors group-hover:text-brass">
                  {story.title}
                </h3>
                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {story.excerpt}
                </p>
                <span
                  aria-hidden="true"
                  className="mt-4 inline-block font-mono text-[0.58rem] uppercase tracking-[0.2em] text-brass opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100"
                >
                  Read →
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
