import { useEffect } from "react";
import { motion } from "framer-motion";
import { periodLabel } from "./labels";
import type { Story, StoryMedia } from "@/lib/stories";

export function StoryReader({
  story,
  media,
  onClose,
}: {
  story: Story;
  media: StoryMedia[];
  onClose: () => void;
}) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const byline =
    story.author_display === "anonymous" || !story.author_other_name?.trim()
      ? "Anonymous"
      : story.author_other_name.trim();

  const journey = [
    [story.origin_city, story.origin_province].filter(Boolean).join(", "),
    story.destination_country
      ? `→ ${[story.destination_place, story.destination_country].filter(Boolean).join(", ")}`
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  const photos = media.filter((m) => m.kind === "photo");
  const links = media.filter((m) => m.kind !== "photo");

  return (
    <>
      <motion.div
        className="fixed inset-0 z-40 bg-navy-deep/85 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.aside
        className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto sm:w-[600px]"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        role="dialog"
        aria-modal="true"
        aria-label={story.title}
      >
        <div className="booklet-spine min-h-full bg-parchment pb-16 pl-11 pr-7 text-navy-deep md:pl-14 md:pr-10">
          <div className="flex items-start justify-end gap-3 pt-6">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="border border-navy-deep/20 px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-navy-deep/70 transition-colors hover:border-flag-red hover:text-flag-red"
            >
              Close ✕
            </button>
          </div>

          <p className="mt-4 font-mono text-[0.6rem] uppercase tracking-[0.24em] text-navy-deep/55">
            {story.story_types.slice(0, 3).join(" · ") || "A community story"}
          </p>
          <h2 className="display mt-4 text-4xl leading-[0.95] text-navy-deep md:text-5xl">
            {story.title}
          </h2>
          <div className="mt-5 h-px w-24 bg-flag-red" aria-hidden="true" />
          <p className="mt-4 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-navy-deep/60">
            By {byline}
            {periodLabel(story.time_period) ? ` · ${periodLabel(story.time_period)}` : ""}
          </p>
          {journey && (
            <p className="mt-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-flag-red">
              {journey}
            </p>
          )}

          <div className="mt-8 space-y-5 leading-loose text-navy-deep/90">
            {(story.body || "").split(/\n{2,}/).map((para, i) => (
              <p
                key={i}
                className={
                  i === 0
                    ? "first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-5xl first-letter:leading-none first-letter:text-flag-red"
                    : ""
                }
              >
                {para}
              </p>
            ))}
          </div>

          {story.turning_point && (
            <blockquote className="my-9 border-l-4 border-flag-red pl-5 text-lg italic leading-relaxed text-navy-deep">
              {story.turning_point}
            </blockquote>
          )}

          {photos.length > 0 && (
            <div className="mt-8 grid grid-cols-2 gap-3">
              {photos.map((m) => (
                <img key={m.id} src={m.url} alt={m.caption ?? ""} className="w-full object-cover" />
              ))}
            </div>
          )}

          {links.length > 0 && (
            <ul className="mt-6 space-y-2 border-t border-navy-deep/15 pt-5">
              {links.map((m) => (
                <li key={m.id}>
                  <a
                    href={m.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="font-mono text-[0.62rem] uppercase tracking-[0.14em] underline decoration-flag-red/50 transition-colors hover:text-flag-red"
                  >
                    {m.kind}: {m.url}
                  </a>
                </li>
              ))}
            </ul>
          )}

          {(story.current_situation || story.situation_rating) && (
            <div className="mt-10 border-t border-navy-deep/15 pt-6">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-navy-deep/55">
                Where they are now
                {story.situation_rating
                  ? ` · ${(situationLabels[story.situation_rating] ?? "").toLowerCase()}`
                  : ""}
              </p>
              {story.current_situation && (
                <p className="mt-4 leading-relaxed text-navy-deep/90">{story.current_situation}</p>
              )}
            </div>
          )}
        </div>
      </motion.aside>
    </>
  );
}

const situationLabels: Record<string, string> = {
  much_better: "Much better",
  better: "Better",
  about_same: "About the same",
  more_difficult: "More difficult",
  very_difficult: "Very difficult",
  mixed: "Mixed",
  prefer_not: "",
};
