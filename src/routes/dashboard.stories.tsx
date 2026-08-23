import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Star } from "@/components/home/Star";
import { StoriesBuilder } from "@/components/dashboard/stories/StoriesBuilder";
import { IncidentBuilder } from "@/components/dashboard/stories/IncidentBuilder";
import { listMyStories, type Story } from "@/lib/stories";
import { listMyIncidentReports, type IncidentReport } from "@/lib/incidentReports";

export const Route = createFileRoute("/dashboard/stories")({
  head: () => ({ meta: [{ title: "My Stories — Amerikaners" }] }),
  component: MyStoriesPage,
});

type Mode = { kind: "story"; id: number | null } | { kind: "incident"; id: number | null } | null;

function MyStoriesPage() {
  const [mode, setMode] = useState<Mode>(null);
  const [stories, setStories] = useState<Story[]>([]);
  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = () => {
    Promise.all([listMyStories(), listMyIncidentReports()])
      .then(([s, i]) => {
        setStories(s);
        setIncidents(i);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(refresh, []);

  const exitTo = () => {
    setMode(null);
    refresh();
  };

  return (
    <div>
      <span className="flex items-center gap-3">
        <Star className="h-5 w-5 text-flag-red" />
        <span className="eyebrow">Tell it like it was</span>
      </span>
      <h1 className="display mt-5 text-[clamp(2rem,5vw,4rem)] text-parchment">My Stories</h1>
      <div className="brass-rule mt-8 max-w-xs" aria-hidden="true" />

      {mode ? (
        <div className="mt-12">
          <button
            type="button"
            onClick={exitTo}
            className="mb-8 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-brass transition-colors hover:text-parchment"
          >
            ← All my stories &amp; reports
          </button>
          {mode.kind === "story" ? (
            <StoriesBuilder key={`s-${mode.id ?? "new"}`} storyId={mode.id} onExit={exitTo} />
          ) : (
            <IncidentBuilder key={`i-${mode.id ?? "new"}`} reportId={mode.id} onExit={exitTo} />
          )}
        </div>
      ) : (
        <>
          {/* The two doors */}
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <DoorPanel
              eyebrow="Share an experience"
              title="Tell a story"
              body="A journey, a success, a family story, something you learned or something people should know. A guided builder helps you shape it — publish publicly or keep it private."
              cta="Start writing"
              onClick={() => setMode({ kind: "story", id: null })}
            />
            <DoorPanel
              eyebrow="Help us document"
              title="Report an incident"
              body="Something happened to you or someone you know. A structured, private report that documents what happened, who was involved and what came of it."
              cta="Report an incident"
              onClick={() => setMode({ kind: "incident", id: null })}
            />
          </div>

          {/* Submissions */}
          <section className="mt-16">
            <h2 className="display text-2xl text-parchment md:text-3xl">Your stories</h2>
            <StoryList
              loading={loading}
              stories={stories}
              onOpen={(id) => setMode({ kind: "story", id })}
            />
          </section>

          <section className="mt-14">
            <h2 className="display text-2xl text-parchment md:text-3xl">Your incident reports</h2>
            <IncidentList
              loading={loading}
              incidents={incidents}
              onOpen={(id) => setMode({ kind: "incident", id })}
            />
          </section>
        </>
      )}
    </div>
  );
}

function DoorPanel({
  eyebrow,
  title,
  body,
  cta,
  onClick,
}: {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  onClick: () => void;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        className="cut-panel group relative w-full bg-card p-9 text-left transition-transform duration-300 hover:-translate-y-1"
        style={{ boxShadow: "var(--shadow-panel)" }}
      >
        <div className="stripe-band absolute left-0 top-0 h-1.5 w-full" aria-hidden="true" />
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="display mt-4 text-3xl text-parchment md:text-4xl">{title}</h2>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">{body}</p>
        <span className="mt-7 inline-flex items-center gap-3 border-b border-brass pb-1 font-mono text-xs uppercase tracking-[0.24em] text-brass transition-colors group-hover:text-parchment">
          {cta} →
        </span>
      </button>
    </div>
  );
}

function StatusChip({ status }: { status: string }) {
  return (
    <span
      className={`inline-block border px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.16em] ${
        status === "published"
          ? "border-emerald-400/40 text-emerald-300"
          : status === "submitted"
            ? "border-brass/40 text-brass"
            : "border-border text-muted-foreground"
      }`}
    >
      {status}
    </span>
  );
}

function StoryList({
  loading,
  stories,
  onOpen,
}: {
  loading: boolean;
  stories: Story[];
  onOpen: (id: number) => void;
}) {
  if (loading) return <p className="mt-6 eyebrow">Loading…</p>;
  if (stories.length === 0)
    return (
      <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Nothing yet. Your drafts and published stories will appear here.
      </p>
    );
  return (
    <ul className="mt-6 space-y-px border border-border bg-border">
      {stories.map((s) => (
        <li key={s.id}>
          <button
            type="button"
            onClick={() => onOpen(s.id)}
            className="flex w-full flex-wrap items-center justify-between gap-3 bg-navy-deep px-5 py-4 text-left transition-colors hover:bg-navy"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm text-parchment">
                {s.title || "Untitled draft"}
              </span>
              <span className="mt-1 block font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted-foreground">
                Updated {new Date(s.updated_at).toLocaleDateString("en-ZA")}
                {s.visibility === "public" && s.status === "published" ? " · Public" : ""}
              </span>
            </span>
            <StatusChip status={s.status} />
          </button>
        </li>
      ))}
    </ul>
  );
}

function IncidentList({
  loading,
  incidents,
  onOpen,
}: {
  loading: boolean;
  incidents: IncidentReport[];
  onOpen: (id: number) => void;
}) {
  if (loading) return <p className="mt-6 eyebrow">Loading…</p>;
  if (incidents.length === 0)
    return (
      <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground">
        No reports yet. Incident reports stay completely private.
      </p>
    );
  return (
    <ul className="mt-6 space-y-px border border-border bg-border">
      {incidents.map((r) => (
        <li key={r.id}>
          <button
            type="button"
            onClick={() => onOpen(r.id)}
            className="flex w-full flex-wrap items-center justify-between gap-3 bg-navy-deep px-5 py-4 text-left transition-colors hover:bg-navy"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm text-parchment">
                {r.narrative.slice(0, 80) || "Untitled report"}…
              </span>
              <span className="mt-1 block font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted-foreground">
                Updated {new Date(r.updated_at).toLocaleDateString("en-ZA")}
                {r.when_text ? ` · ${r.when_text}` : ""}
              </span>
            </span>
            <StatusChip status={r.status} />
          </button>
        </li>
      ))}
    </ul>
  );
}
