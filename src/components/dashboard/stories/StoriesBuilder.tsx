import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth";
import {
  addStoryMedia,
  deleteStory,
  deleteStoryMedia,
  emptyStory,
  getMyStory,
  listStoryMedia,
  saveStoryDraft,
  situationRatingOptions,
  storyPrompts,
  storyTypeOptions,
  timePeriodOptions,
  uploadStoryPhoto,
  type Story,
  type StoryMedia,
} from "@/lib/stories";
import { ChipMulti, ChoiceGroup, Field, StepShell, inputClass } from "../eligibility/primitives";

const STEPS = [
  "Title",
  "Your story",
  "When",
  "Where",
  "Turning point",
  "Where you are now",
  "Photos & media",
  "Author & privacy",
  "Preview & publish",
] as const;

export function StoriesBuilder({
  storyId,
  onExit,
}: {
  storyId: number | null;
  onExit: () => void;
}) {
  const { user } = useAuth();
  const [story, setStory] = useState<Story | null>(null);
  const [media, setMedia] = useState<StoryMedia[]>([]);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    if (storyId) {
      Promise.all([getMyStory(storyId), listStoryMedia(storyId)])
        .then(([s, m]) => {
          if (s) setStory(s);
        })
        .catch((e) => setError(e instanceof Error ? e.message : "Could not load this draft."))
        .finally(() => setLoading(false));
    } else {
      setStory(emptyStory(user.id));
      setLoading(false);
    }
  }, [storyId, user]);

  const patch = useCallback((p: Partial<Story>) => {
    setStory((prev) => (prev ? { ...prev, ...p } : prev));
  }, []);

  const goTo = useCallback(
    async (next: number) => {
      if (!story || !user) return;
      setStep(Math.max(0, Math.min(next, STEPS.length - 1)));
      setBusy(true);
      try {
        const saved = await saveStoryDraft(story);
        setStory(saved);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not save your draft.");
      } finally {
        setBusy(false);
      }
    },
    [story, user],
  );

  // Resolve the display name once we reach the author step
  useEffect(() => {
    if (!user || !story || step !== 7) return;
    if (story.author_display === "anonymous") return;
    if (story.author_other_name?.trim()) return;
    const meta = user;
    const full = [meta.firstName, meta.lastName].filter(Boolean).join(" ");
    patch({
      author_other_name: story.author_display === "first_name" ? meta.firstName || full : full,
    });
  }, [step, story, user, patch]);

  if (loading || !story || !user) {
    return <p className="eyebrow">{loading ? "Loading…" : "You need to sign in."}</p>;
  }

  /* ---------- Media helpers ---------- */

  const refreshMedia = async () => {
    if (!story.id) return;
    try {
      setMedia(await listStoryMedia(story.id));
    } catch {
      /* non-fatal */
    }
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || !story.id) return;
    setBusy(true);
    setError(null);
    try {
      for (const file of Array.from(files).slice(0, 6)) {
        const url = await uploadStoryPhoto(user.id, story.id, file);
        await addStoryMedia(story.id, user.id, { kind: "photo", url });
      }
      await refreshMedia();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed. Try smaller photos.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddLink = async (kind: StoryMedia["kind"], url: string) => {
    if (!story.id || !url.trim()) return;
    try {
      await addStoryMedia(story.id, user.id, { kind, url: url.trim() });
      await refreshMedia();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not add that link.");
    }
  };

  const handleRemoveMedia = async (id: number) => {
    try {
      await deleteStoryMedia(id);
      setMedia((prev) => prev.filter((m) => m.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not remove that item.");
    }
  };

  /* ---------- Publish ---------- */

  const missingForPublish = [
    ...(story.title.trim().length > 2 ? [] : ["a title"]),
    ...(story.body.trim().length >= 20 ? [] : ["your story text (at least a couple of sentences)"]),
  ];

  const resolveByline = (): string | null => {
    const full = [user.firstName, user.lastName].filter(Boolean).join(" ");
    switch (story.author_display) {
      case "anonymous":
        return null;
      case "first_name":
        return user.firstName || full || null;
      case "other":
        return story.author_other_name?.trim() || null;
      default:
        return full || null;
    }
  };

  const handlePublish = async () => {
    setBusy(true);
    setError(null);
    try {
      await saveStoryDraft({
        ...story,
        author_other_name: resolveByline(),
        status: "published",
        visibility: "public",
        published_at: new Date().toISOString(),
      });
      onExit();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Publishing failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteDraft = async () => {
    if (!window.confirm("Delete this draft permanently?")) return;
    setBusy(true);
    try {
      if (story.id > 0) await deleteStory(story.id);
      onExit();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete the draft.");
    } finally {
      setBusy(false);
    }
  };

  const canContinue =
    step === 0 ? story.title.trim().length > 2 : step === 1 ? story.body.trim().length >= 20 : true;

  return (
    <div>
      {/* Step rail */}
      <div className="mb-10 flex flex-wrap gap-x-5 gap-y-2">
        {STEPS.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => i < step && void goTo(i)}
            className={`font-mono text-[0.58rem] uppercase tracking-[0.18em] transition-colors ${
              i === step
                ? "text-flag-red"
                : i < step
                  ? "text-brass hover:text-parchment"
                  : "text-muted-foreground opacity-60"
            }`}
          >
            {String(i + 1).padStart(2, "0")} · {label}
          </button>
        ))}
      </div>

      {error && (
        <p className="mb-6 border-l-2 border-flag-red bg-navy px-4 py-3 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-flag-red">
          {error}
        </p>
      )}

      <motion.div
        key={step}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {step === 0 && (
          <StepShell
            step={1}
            total={STEPS.length}
            title="Give your story a title"
            intro='Something like "Our Journey From Pretoria to Texas", or "Starting Over at 52".'
          >
            <div className="max-w-xl space-y-8">
              <Field label="What would you call your story?" htmlFor="st-title">
                <input
                  id="st-title"
                  value={story.title}
                  onChange={(e) => patch({ title: e.target.value })}
                  placeholder="Our Journey From Pretoria to Texas"
                  className={`${inputClass} !text-lg`}
                />
              </Field>
              <ChipMulti
                label="What kind of story is this? (optional)"
                options={storyTypeOptions}
                values={story.story_types}
                onChange={(v) => patch({ story_types: v })}
              />
            </div>
          </StepShell>
        )}

        {step === 1 && (
          <StepShell
            step={2}
            total={STEPS.length}
            title="Tell us your story"
            intro="Write as much or as little as you'd like. You don't need to answer a specific question — just tell your story."
          >
            <div className="max-w-3xl">
              <textarea
                rows={14}
                value={story.body}
                onChange={(e) => patch({ body: e.target.value })}
                placeholder="Tell us what happened, in your own words…"
                className={`${inputClass} leading-loose`}
              />
              <div className="mt-5">
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-brass-dim">
                  Need some inspiration?
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {storyPrompts.map((p) => (
                    <span
                      key={p}
                      className="border border-border px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted-foreground"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </StepShell>
        )}

        {step === 2 && (
          <StepShell
            step={3}
            total={STEPS.length}
            title="When does your story take place?"
            intro="A story rarely has one date — pick whatever fits."
          >
            <div className="max-w-xl space-y-8">
              <ChoiceGroup
                name="time_period"
                label="When does it take place?"
                options={timePeriodOptions.map((o) => ({ value: o.value, label: o.label }))}
                value={story.time_period}
                onChange={(v) => patch({ time_period: v })}
              />
              <div className="grid grid-cols-2 gap-4">
                <Field label="When did it begin? (optional)" htmlFor="st-began">
                  <input
                    id="st-began"
                    value={story.began_text ?? ""}
                    onChange={(e) => patch({ began_text: e.target.value })}
                    placeholder="e.g. Early 2024"
                    className={inputClass}
                  />
                </Field>
                <Field label="When did it end? (optional)" htmlFor="st-ended">
                  <input
                    id="st-ended"
                    value={story.ended_text ?? ""}
                    onChange={(e) => patch({ ended_text: e.target.value })}
                    placeholder="e.g. Ongoing"
                    className={inputClass}
                  />
                </Field>
              </div>
            </div>
          </StepShell>
        )}

        {step === 3 && (
          <StepShell step={4} total={STEPS.length} title="Where does your story take place?">
            <div className="max-w-xl space-y-8">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Province (optional)" htmlFor="st-province">
                  <input
                    id="st-province"
                    value={story.origin_province ?? ""}
                    onChange={(e) => patch({ origin_province: e.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field label="City / town (optional)" htmlFor="st-city">
                  <input
                    id="st-city"
                    value={story.origin_city ?? ""}
                    onChange={(e) => patch({ origin_city: e.target.value })}
                    className={inputClass}
                  />
                </Field>
              </div>
              <ChoiceGroup
                name="traveled"
                label="Did your story take you somewhere else?"
                options={[
                  { value: "yes", label: "Yes" },
                  { value: "no", label: "No" },
                ]}
                value={story.traveled_abroad === null ? null : story.traveled_abroad ? "yes" : "no"}
                onChange={(v) =>
                  patch({
                    traveled_abroad: v === "yes" ? true : v === "no" ? false : null,
                    ...(v === "no" ? { destination_country: null, destination_place: null } : {}),
                  })
                }
              />
              {story.traveled_abroad && (
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Country" htmlFor="st-country">
                    <input
                      id="st-country"
                      value={story.destination_country ?? ""}
                      onChange={(e) => patch({ destination_country: e.target.value })}
                      placeholder="United States / Canada / UK…"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="City / state (optional)" htmlFor="st-dplace">
                    <input
                      id="st-dplace"
                      value={story.destination_place ?? ""}
                      onChange={(e) => patch({ destination_place: e.target.value })}
                      className={inputClass}
                    />
                  </Field>
                </div>
              )}
            </div>
          </StepShell>
        )}

        {step === 4 && (
          <StepShell
            step={5}
            total={STEPS.length}
            title="What changed?"
            intro="What was the turning point in your story?"
          >
            <div className="max-w-3xl">
              <textarea
                rows={7}
                value={story.turning_point ?? ""}
                onChange={(e) => patch({ turning_point: e.target.value })}
                placeholder="Tell us about the moment things changed…"
                className={`${inputClass} leading-relaxed`}
              />
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  "What made you decide?",
                  "Was there a particular event?",
                  "Did an opportunity come up?",
                  "Did someone influence you?",
                ].map((p) => (
                  <span
                    key={p}
                    className="border border-border px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted-foreground"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </StepShell>
        )}

        {step === 5 && (
          <StepShell step={6} total={STEPS.length} title="Where are you now?">
            <div className="max-w-3xl space-y-8">
              <ChoiceGroup
                name="situation"
                label="How would you describe things now?"
                options={situationRatingOptions}
                value={story.situation_rating}
                onChange={(v) => patch({ situation_rating: v })}
              />
              <Field label="What has changed since then? (optional)" htmlFor="st-now">
                <textarea
                  id="st-now"
                  rows={6}
                  value={story.current_situation ?? ""}
                  onChange={(e) => patch({ current_situation: e.target.value })}
                  placeholder="We have been here for three years. My children are settled…"
                  className={`${inputClass} leading-relaxed`}
                />
              </Field>
            </div>
          </StepShell>
        )}

        {step === 6 && (
          <StepShell
            step={7}
            total={STEPS.length}
            title="Add photos or media"
            intro="This is not evidence collection — just anything that helps tell your story. Photos upload directly; videos and documents can be added as links for now."
          >
            {!story.id ? (
              <p className="eyebrow">Continue past this step and come back to add media.</p>
            ) : (
              <div className="max-w-3xl space-y-8">
                <div>
                  <label className="cut-tl inline-flex cursor-pointer items-center gap-3 bg-flag-red px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5">
                    Upload photos
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => void handleUpload(e.target.files)}
                      disabled={busy}
                    />
                  </label>
                  {busy && <p className="mt-3 eyebrow">Uploading…</p>}
                </div>

                {media.length > 0 && (
                  <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {media.map((m) => (
                      <li key={m.id} className="relative border border-border">
                        {m.kind === "photo" ? (
                          <img src={m.url} alt="" className="aspect-square w-full object-cover" />
                        ) : (
                          <a
                            href={m.url}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="flex aspect-square items-center justify-center p-4 text-center font-mono text-[0.6rem] uppercase tracking-[0.14em] text-brass"
                          >
                            {m.kind}: {m.url.slice(0, 40)}…
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleRemoveMedia(m.id)}
                          aria-label="Remove"
                          className="absolute right-2 top-2 bg-navy-deep/80 px-2 py-1 font-mono text-[0.55rem] uppercase text-parchment hover:bg-flag-red"
                        >
                          ✕
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <LinkForm onAdd={handleAddLink} />
              </div>
            )}
          </StepShell>
        )}

        {step === 7 && (
          <StepShell step={8} total={STEPS.length} title="Author & privacy">
            <div className="max-w-xl space-y-8">
              <ChoiceGroup
                name="author"
                label="How would you like your name to appear?"
                options={[
                  { value: "full_name", label: "My full name" },
                  { value: "first_name", label: "First name only" },
                  { value: "anonymous", label: "Anonymous" },
                  { value: "other", label: "Other name" },
                ]}
                value={story.author_display}
                onChange={(v) => patch({ author_display: v })}
              />
              {story.author_display === "other" && (
                <Field label="The name to display" htmlFor="st-othername">
                  <input
                    id="st-othername"
                    value={story.author_other_name ?? ""}
                    onChange={(e) => patch({ author_other_name: e.target.value })}
                    className={inputClass}
                  />
                </Field>
              )}
              <ChoiceGroup
                name="contact"
                label="Would you like people to be able to contact you about your story?"
                options={[
                  { value: "yes", label: "Yes" },
                  { value: "no", label: "No" },
                ]}
                value={story.contact_allowed === null ? null : story.contact_allowed ? "yes" : "no"}
                onChange={(v) => patch({ contact_allowed: v === "yes" })}
              />
              <ChoiceGroup
                name="visibility"
                label="Who should see this story?"
                options={[
                  { value: "public", label: "Public — appear on our Stories page" },
                  { value: "private", label: "Private — keep it as my draft" },
                ]}
                value={story.visibility === "community" ? null : story.visibility}
                onChange={(v) => patch({ visibility: v === "public" ? "public" : "private" })}
              />
              <p className="font-mono text-[0.6rem] uppercase leading-relaxed tracking-[0.12em] text-brass-dim">
                Community-only sharing is coming with the community feature.
              </p>
            </div>
          </StepShell>
        )}

        {step === 8 && <Preview story={story} />}

        {/* Nav buttons */}
        <div className="mt-12 flex flex-wrap items-center gap-5">
          {step > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void goTo(step - 1)}
              className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-parchment disabled:opacity-50"
            >
              ← Back
            </button>
          )}
          {step < STEPS.length - 1 && (
            <button
              type="button"
              disabled={busy || !canContinue}
              onClick={() => void goTo(step + 1)}
              className="cut-tl bg-flag-red px-8 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-50"
            >
              Continue →
            </button>
          )}
          {step === STEPS.length - 1 && story.status === "draft" && (
            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={busy || missingForPublish.length > 0}
                onClick={() => void handlePublish()}
                className="cut-tl self-start bg-flag-red px-8 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-50"
              >
                Publish story
              </button>
              {missingForPublish.length > 0 && (
                <p className="max-w-sm border-l-2 border-flag-red bg-navy px-4 py-3 font-mono text-[0.62rem] uppercase leading-relaxed tracking-[0.12em] text-flag-red">
                  Before publishing, add {missingForPublish.join(" and ")}.{" "}
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="underline hover:text-parchment"
                  >
                    Go to title
                  </button>{" "}
                  or{" "}
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="underline hover:text-parchment"
                  >
                    write your story
                  </button>
                  .
                </p>
              )}
            </div>
          )}
          {step === STEPS.length - 1 && story.status === "published" && (
            <span className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-emerald-400">
              ✓ Published{story.visibility === "public" ? " — live on our Stories page" : ""}
            </span>
          )}
          <button
            type="button"
            onClick={() => void goTo(8)}
            className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-brass transition-colors hover:text-parchment"
          >
            Save & preview
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onExit}
            className="ml-auto font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-parchment disabled:opacity-50"
          >
            Exit — draft saves automatically
          </button>
        </div>

        {story.id > 0 && story.status === "draft" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleDeleteDraft()}
            className="mt-8 block font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground underline decoration-border transition-colors hover:text-flag-red"
          >
            Delete this draft
          </button>
        )}
      </motion.div>
    </div>
  );
}

function LinkForm({
  onAdd,
}: {
  onAdd: (kind: "video" | "document" | "link", url: string) => Promise<void>;
}) {
  const [kind, setKind] = useState<"video" | "document" | "link">("link");
  const [url, setUrl] = useState("");
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        void onAdd(kind, url).then(() => setUrl(""));
      }}
    >
      <Field label="Type" htmlFor="sm-kind">
        <select
          id="sm-kind"
          value={kind}
          onChange={(e) => setKind(e.target.value as typeof kind)}
          className={inputClass}
        >
          <option value="video">Video link</option>
          <option value="document">Document link</option>
          <option value="link">Other link</option>
        </select>
      </Field>
      <Field label="URL" htmlFor="sm-url">
        <input
          id="sm-url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://…"
          className={`${inputClass} w-72`}
        />
      </Field>
      <button
        type="submit"
        className="bg-secondary px-6 py-3 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-parchment transition-colors hover:bg-flag-red"
      >
        Add
      </button>
    </form>
  );
}

function Preview({ story }: { story: Story }) {
  return (
    <StepShell step={9} total={STEPS.length} title="Preview your story">
      <div className="booklet max-w-2xl rotate-[-0.6deg] bg-parchment p-10 text-navy-deep shadow-panel md:p-12">
        <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-navy-deep/60">
          {story.story_types.slice(0, 3).join(" · ") || "A community story"}
        </p>
        <h2 className="display mt-4 text-3xl leading-tight text-navy-deep md:text-4xl">
          {story.title || "Untitled"}
        </h2>
        <div className="mt-3 h-px w-24 bg-flag-red" aria-hidden="true" />
        <p className="mt-6 whitespace-pre-line leading-relaxed text-navy-deep/90">
          {story.body || "Your story will appear here…"}
        </p>
        {(story.began_text || story.ended_text || story.destination_country) && (
          <p className="mt-8 border-t border-navy-deep/20 pt-4 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-navy-deep/60">
            {[
              story.began_text,
              story.ended_text,
              story.origin_province,
              story.destination_country ? `South Africa → ${story.destination_country}` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
      </div>
    </StepShell>
  );
}
