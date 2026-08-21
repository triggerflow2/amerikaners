import { motion } from "framer-motion";
import news1 from "@/assets/news-1.jpg";
import news2 from "@/assets/news-2.jpg";
import news3 from "@/assets/news-3.jpg";

const stories = [
  {
    image: news1,
    alt: "Dry South African farmland at dusk beside a distant fence line",
    title: "People illegally occupied land in a South African city",
    excerpt:
      "Families and businesses in the Ruimsig suburb of Mogale City are increasingly distressed by the ongoing illegal occupation of privately owned land.",
    date: "20 August 2026",
    span: "lg:col-span-7",
  },
  {
    image: news2,
    alt: "Columned government building beneath dramatic clouds",
    title: "No white businesses welcome for state contracts below R20 million",
    excerpt:
      "Draft Public Procurement Regulations would require businesses awarded contracts below R20 million to be 100% black owned.",
    date: "21 August 2026",
    span: "lg:col-span-5",
  },
  {
    image: news3,
    alt: "Aircraft wing above golden clouds at sunset",
    title: "Stories from families who have already made the journey",
    excerpt:
      "First-hand accounts of arrival, paperwork, work permits and the first winter &mdash; recorded by the community, for the community.",
    date: "19 August 2026",
    span: "lg:col-span-12",
  },
];

export function LatestNews() {
  return (
    <section className="bg-navy-deep px-6 py-24 md:px-14">
      <div className="mx-auto w-full max-w-[1400px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="display text-[clamp(2rem,5vw,4.25rem)] text-parchment">
            Latest <span className="text-flag-red">news</span>
          </h2>
          <p className="eyebrow">From South Africa and around the world</p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          {stories.map((story, i) => (
            <motion.article
              key={story.title}
              initial={{ opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-70px" }}
              transition={{ duration: 0.65, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -6 }}
              className={`cut-tl group relative overflow-hidden bg-card ${story.span}`}
            >
              <div className="relative aspect-[16/9] overflow-hidden">
                <img
                  src={story.image}
                  alt={story.alt}
                  loading="lazy"
                  width={1024}
                  height={640}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div
                  className="stripe-rail absolute right-0 top-0 h-full w-[6px] opacity-80"
                  aria-hidden="true"
                />
              </div>
              <div className="p-8">
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.24em] text-brass">
                  {story.date}
                </span>
                <h3 className="mt-4 text-2xl leading-tight text-parchment">{story.title}</h3>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {story.excerpt}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
