import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Header } from "@/components/site/Header";
import { StoryBooklet } from "@/components/stories/StoryBooklet";
import { StoryReader } from "@/components/stories/StoryReader";
import { getPublicStory, listPublicStories, type PublicStoryCard } from "@/lib/stories";

const title = "Stories — Amerikaners";
const description =
  "Real stories from the community: journeys out of South Africa, new beginnings in America, incidents documented and lives rebuilt.";

export const Route = createFileRoute("/stories")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: StoriesPage,
});

function StoriesPage() {
  const [cards, setCards] = useState<PublicStoryCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<number | null>(null);
  const [reader, setReader] = useState<Awaited<ReturnType<typeof getPublicStory>>>(null);

  useEffect(() => {
    listPublicStories()
      .then(setCards)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (openId === null) {
      setReader(null);
      return;
    }
    let cancelled = false;
    getPublicStory(openId)
      .then((d) => !cancelled && setReader(d))
      .catch(() => !cancelled && setOpenId(null));
    return () => {
      cancelled = true;
    };
  }, [openId]);

  return (
    <main className="min-h-screen bg-navy-deep">
      <div className="mx-auto w-full max-w-[1400px] px-6 pt-8 md:px-14">
        <Header />
      </div>

      <header className="mx-auto w-full max-w-[1400px] px-6 pb-4 pt-20 md:px-14">
        <p className="eyebrow">From the community</p>
        <h1 className="display mt-5 max-w-4xl text-[clamp(2.25rem,6vw,5rem)] text-parchment">
          Stories
        </h1>
        <div className="brass-rule mt-8 max-w-xs" aria-hidden="true" />
        <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Journeys out of South Africa, new beginnings in America, families that stayed, incidents
          documented, and lives rebuilt. Told by the people who lived them.
        </p>
      </header>

      <section className="mx-auto w-full max-w-[1400px] px-6 py-16 md:px-14">
        {loading ? (
          <p className="eyebrow">Opening the shelf…</p>
        ) : cards.length === 0 ? (
          <div
            className="cut-panel relative max-w-2xl bg-card p-9"
            style={{ boxShadow: "var(--shadow-panel)" }}
          >
            <div className="stripe-band absolute left-0 top-0 h-1.5 w-full" aria-hidden="true" />
            <p className="text-2xl leading-tight text-parchment">
              The first stories are being written.
            </p>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Signed-in members can share their own story or document an incident through{" "}
              <span className="font-mono text-brass">My Stories</span> on their dashboard.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card, i) => (
              <StoryBooklet key={card.id} card={card} index={i} onOpen={setOpenId} />
            ))}
          </div>
        )}
      </section>

      <AnimatePresence>
        {openId !== null && reader && (
          <StoryReader
            key={`r-${openId}`}
            story={reader.story}
            media={reader.media}
            onClose={() => setOpenId(null)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
