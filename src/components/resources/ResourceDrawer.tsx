import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  stageLabels,
  toggleResourceComplete,
  toggleTaskComplete,
  type Resource,
  type ResourceSection,
  type ResourceStage,
  type ResourceTask,
  type SourceType,
} from "@/lib/resources";
import { Star } from "../home/Star";

export type DrawerData = {
  resource: Resource;
  sections: ResourceSection[];
  tasks: ResourceTask[];
};

const sourceMeta: Record<SourceType, { label: string; className: string }> = {
  official: {
    label: "Official government information",
    className: "border-emerald-400/40 text-emerald-300",
  },
  amerikaners: {
    label: "Amerikaners guidance",
    className: "border-brass/40 text-brass",
  },
  community: {
    label: "Community resource",
    className: "border-flag-red/40 text-flag-red",
  },
};

function SourceBadge({ type }: { type: SourceType }) {
  const meta = sourceMeta[type] ?? sourceMeta["amerikaners"];
  return (
    <span
      className={`inline-block border px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

function formatReviewDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" });
}

export function ResourceDrawer({
  data,
  completedResource,
  completedTasks,
  signedIn,
  onToggleTask,
  onToggleComplete,
  onClose,
}: {
  data: DrawerData;
  completedResource: boolean;
  completedTasks: Set<number>;
  signedIn: boolean;
  onToggleTask: (taskId: number, complete: boolean) => void;
  onToggleComplete: (complete: boolean) => void;
  onClose: () => void;
}) {
  const { resource, sections, tasks } = data;
  const [openSections, setOpenSections] = useState<Set<number>>(
    () => new Set(sections[0]?.id ? [sections[0].id] : []),
  );
  const [taskBusy, setTaskBusy] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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

  const toggleSection = (id: number) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleTask = async (taskId: number, complete: boolean) => {
    setTaskBusy(taskId);
    try {
      await toggleTaskComplete(taskId, complete);
      onToggleTask(taskId, complete);
      setNotice(null);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not save that.");
    } finally {
      setTaskBusy(null);
    }
  };

  const handleToggleComplete = async (complete: boolean) => {
    setTaskBusy(-1);
    try {
      await toggleResourceComplete(resource.id, complete);
      onToggleComplete(complete);
      setNotice(null);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not save that.");
    } finally {
      setTaskBusy(null);
    }
  };

  const doneCount = tasks.filter((t) => completedTasks.has(t.id)).length;

  return (
    <>
      <motion.div
        className="fixed inset-0 z-40 bg-navy-deep/80 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.aside
        className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto border-l border-border bg-navy-deep sm:w-[520px]"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        role="dialog"
        aria-modal="true"
        aria-label={resource.title}
      >
        <div className="stripe-band h-2 w-full" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4 px-7 pt-7 md:px-9">
          <div>
            <p className="eyebrow">{stageLabels[resource.stage as ResourceStage]}</p>
            <h2 className="display mt-3 text-3xl leading-none text-parchment md:text-4xl">
              {resource.title}
            </h2>
            <p className="mt-3 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
              {resource.read_minutes} min read &middot; {tasks.length} checklist items
              {doneCount > 0 && (
                <span className="text-emerald-400">
                  {" "}
                  · {doneCount}/{tasks.length} done
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 font-mono text-sm text-muted-foreground transition-colors hover:text-flag-red"
          >
            ✕
          </button>
        </div>

        {resource.summary && (
          <p className="mt-5 px-7 text-sm leading-relaxed text-muted-foreground md:px-9">
            {resource.summary}
          </p>
        )}

        <div className="mt-5 px-7 md:px-9">
          <SourceBadge type={resource.source_type as SourceType} />
        </div>

        {sections.length === 0 && tasks.length === 0 && (
          <p className="mx-7 mt-8 border border-border bg-navy px-5 py-4 font-mono text-[0.65rem] uppercase leading-relaxed tracking-[0.14em] text-brass-dim md:mx-9">
            Full guidance for this step is being prepared and will appear here first.
          </p>
        )}

        {notice && (
          <p className="mx-7 mt-6 border-l-2 border-flag-red bg-navy px-4 py-3 font-mono text-[0.65rem] uppercase leading-relaxed tracking-[0.12em] text-flag-red md:mx-9">
            {notice}
          </p>
        )}

        {/* Accordion sections */}
        <div className="mt-8 px-7 md:px-9">
          <p className="eyebrow mb-4">What you need to know</p>
          <ul className="border-t border-border">
            {sections.map((section) => {
              const open = openSections.has(section.id);
              return (
                <li key={section.id} className="border-b border-border">
                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    aria-expanded={open}
                    className="group flex w-full items-center justify-between gap-4 py-4 text-left"
                  >
                    <span
                      className={`text-sm transition-colors ${
                        open ? "text-parchment" : "text-muted-foreground group-hover:text-parchment"
                      }`}
                    >
                      {section.title}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`font-mono text-xs transition-transform duration-300 ${
                        open ? "-rotate-90 text-flag-red" : "rotate-90 text-brass-dim"
                      }`}
                    >
                      ▸
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="whitespace-pre-line pb-5 text-sm leading-relaxed text-muted-foreground">
                          {section.body}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Checklist */}
        {tasks.length > 0 && (
          <div className="mt-10 px-7 md:px-9">
            <div className="flex items-end justify-between gap-4">
              <p className="eyebrow">Your checklist</p>
              {!signedIn && (
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-brass-dim">
                  Sign in to track progress
                </span>
              )}
            </div>
            <ul className="mt-4 space-y-px border border-border bg-border">
              {tasks.map((task) => {
                const done = completedTasks.has(task.id);
                return (
                  <li key={task.id}>
                    <button
                      type="button"
                      disabled={!signedIn || taskBusy !== null}
                      onClick={() => void handleToggleTask(task.id, !done)}
                      aria-pressed={done}
                      className={`flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors ${
                        signedIn
                          ? "bg-navy-deep hover:bg-navy"
                          : "cursor-default bg-navy-deep opacity-70"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-4 w-4 shrink-0 items-center justify-center border text-[0.55rem] ${
                          done
                            ? "border-flag-red bg-flag-red/20 text-flag-red"
                            : "border-border text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                      <span
                        className={`text-sm ${done ? "text-parchment line-through decoration-brass/50" : "text-muted-foreground"}`}
                      >
                        {task.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Mark complete */}
        <div className="mt-10 px-7 md:px-9">
          <button
            type="button"
            disabled={!signedIn || taskBusy === -1}
            onClick={() => void handleToggleComplete(!completedResource)}
            className={`cut-tl inline-flex items-center gap-3 px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] transition-transform duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${
              completedResource
                ? "bg-secondary text-parchment hover:bg-navy"
                : "bg-flag-red text-parchment hover:-translate-y-0.5"
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${completedResource ? "text-emerald-400" : "text-parchment"}`}
            />
            {completedResource ? "Completed — undo?" : "Mark as completed"}
          </button>
        </div>

        {/* Footer */}
        <footer className="mt-12 border-t border-border bg-navy/50 px-7 py-6 md:px-9">
          <p className="font-mono text-[0.62rem] uppercase leading-relaxed tracking-[0.14em] text-brass-dim">
            Last reviewed · {formatReviewDate(resource.last_reviewed_at)} · Reviewed by Amerikaners
          </p>
          {resource.official_links?.length > 0 && (
            <div className="mt-4">
              <p className="eyebrow mb-3">Official resources</p>
              <ul className="space-y-2">
                {(resource.official_links as Array<{ label: string; url: string }>).map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-brass transition-colors hover:text-parchment"
                    >
                      {link.label} →
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </footer>

        <div className="pb-10" />
      </motion.aside>
    </>
  );
}
