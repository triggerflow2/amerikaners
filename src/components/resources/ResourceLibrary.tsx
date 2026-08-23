import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  getResourceDetail,
  listResources,
  loadProgress,
  loadTaskCounts,
  stageLabels,
  type Resource,
} from "@/lib/resources";
import { useAuth } from "@/lib/auth";
import { ResourceDrawer, type DrawerData } from "./ResourceDrawer";

export type StageGroup = {
  id: string;
  label: string;
  blurb: string;
};

const journeyGroups: StageGroup[] = [
  {
    id: "before_departure",
    label: stageLabels["before_departure"],
    blurb: "Everything to prepare, settle and close out while you are still in South Africa.",
  },
  {
    id: "first_90_days",
    label: stageLabels["first_90_days"],
    blurb: "Arrival, registration, work and settling in during your first months in America.",
  },
  {
    id: "path_forward",
    label: stageLabels["path_forward"],
    blurb: "Refugee status, permanent residence and the long road to citizenship.",
  },
];

export function ResourceLibrary({
  compact = false,
  groups,
}: {
  compact?: boolean;
  groups?: StageGroup[];
}) {
  const activeGroups = useMemo(() => {
    if (groups) return groups;
    return compact ? journeyGroups.filter((g) => g.id === "before_departure") : journeyGroups;
  }, [groups, compact]);
  const { user } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [taskCounts, setTaskCounts] = useState<Record<number, number>>({});
  const [progress, setProgress] = useState<{ resources: Set<number>; tasks: Set<number> }>({
    resources: new Set(),
    tasks: new Set(),
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [drawerData, setDrawerData] = useState<DrawerData | null>(null);

  useEffect(() => {
    Promise.all([listResources(), loadTaskCounts()])
      .then(([res, counts]) => {
        setResources(res);
        setTaskCounts(counts);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load resources."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user) {
      loadProgress()
        .then((p) =>
          setProgress({
            resources: new Set(p.completedResources),
            tasks: new Set(p.completedTasks),
          }),
        )
        .catch(() => {});
    } else {
      setProgress({ resources: new Set(), tasks: new Set() });
    }
  }, [user]);

  // Load drawer content when a resource is selected
  useEffect(() => {
    if (!selectedSlug) {
      setDrawerData(null);
      return;
    }
    let cancelled = false;
    getResourceDetail(selectedSlug)
      .then((d) => !cancelled && setDrawerData(d))
      .catch(
        (e) => !cancelled && setError(e instanceof Error ? e.message : "Could not open that."),
      );
    return () => {
      cancelled = true;
    };
  }, [selectedSlug]);

  const toggleTask = useCallback((taskId: number, complete: boolean) => {
    setProgress((prev) => {
      const next = new Set(prev.tasks);
      if (complete) next.add(taskId);
      else next.delete(taskId);
      return { ...prev, tasks: next };
    });
  }, []);

  const toggleComplete = useCallback((resourceId: number, complete: boolean) => {
    setProgress((prev) => {
      const next = new Set(prev.resources);
      if (complete) next.add(resourceId);
      else next.delete(resourceId);
      return { ...prev, resources: next };
    });
  }, []);

  const visibleStages = activeGroups;

  if (loading) return <p className="eyebrow">Loading the library&hellip;</p>;
  if (error && resources.length === 0) {
    return (
      <p className="border-l-2 border-flag-red bg-navy px-4 py-3 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-flag-red">
        {error}
      </p>
    );
  }

  let stageIndex = 0;

  return (
    <div>
      {visibleStages.map((stage) => {
        const items = resources.filter((r) => r.stage === stage.id);
        stageIndex += 1;
        return (
          <section key={stage.id} className={compact ? "" : "mt-20 first:mt-0"}>
            {!compact && (
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="eyebrow">Section {String(stageIndex).padStart(2, "0")}</p>
                  <h2 className="display mt-4 text-[clamp(1.75rem,4vw,3.25rem)] text-parchment">
                    {stage.label}
                  </h2>
                </div>
                <p className="max-w-xs font-mono text-[0.65rem] uppercase leading-relaxed tracking-[0.18em] text-muted-foreground">
                  {stage.blurb}
                </p>
              </div>
            )}

            {items.length > 0 ? (
              <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${compact ? "" : "mt-12"}`}>
                {items.map((item, i) => {
                  const done = progress.resources.has(item.id);
                  const taskTotal = taskCounts[item.id] ?? 0;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{
                        duration: 0.5,
                        delay: Math.min(i * 0.05, 0.3),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onClick={() => setSelectedSlug(item.slug)}
                      className="cut-tl group relative bg-card p-7 text-left transition-transform duration-300 hover:-translate-y-1"
                    >
                      <div
                        className="stripe-rail absolute right-0 top-0 h-full w-[5px] opacity-60"
                        aria-hidden="true"
                      />
                      <span className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-brass-dim group-hover:text-brass">
                          {taskTotal > 0
                            ? `${taskTotal} steps · ${item.read_minutes} min`
                            : "In preparation"}
                        </span>
                        <StarDone done={done} />
                      </span>
                      <h3 className="mt-5 text-xl leading-snug text-parchment">{item.title}</h3>
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                        {item.summary}
                      </p>
                    </motion.button>
                  );
                })}
              </div>
            ) : (
              <div
                className="cut-panel relative mt-12 max-w-3xl bg-card p-8"
                style={{ boxShadow: "var(--shadow-panel)" }}
              >
                <div
                  className="stripe-band absolute left-0 top-0 h-1.5 w-full"
                  aria-hidden="true"
                />
                <p className="text-xl leading-snug text-parchment">Guides in preparation</p>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
                  This stage of the journey is being written now and will appear here first.
                </p>
              </div>
            )}
          </section>
        );
      })}

      {error && resources.length > 0 && (
        <p className="mt-8 border-l-2 border-flag-red bg-navy px-4 py-3 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-flag-red">
          {error}
        </p>
      )}

      <AnimatePresence>
        {selectedSlug && drawerData && (
          <ResourceDrawer
            key={selectedSlug}
            data={drawerData}
            completedResource={progress.resources.has(drawerData.resource.id)}
            completedTasks={progress.tasks}
            signedIn={Boolean(user)}
            onToggleTask={toggleTask}
            onToggleComplete={(complete) => toggleComplete(drawerData.resource.id, complete)}
            onClose={() => setSelectedSlug(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function StarDone({ done }: { done: boolean }) {
  return (
    <span
      title={done ? "Completed" : undefined}
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[0.5rem] ${
        done ? "border-emerald-400/60 text-emerald-400" : "border-border text-transparent"
      }`}
      aria-hidden="true"
    >
      ✓
    </span>
  );
}
