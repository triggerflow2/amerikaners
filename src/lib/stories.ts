import { getSupabase } from "./supabase";

export type StoryVisibility = "public" | "community" | "private";
export type StoryStatus = "draft" | "published";

export type Story = {
  id: number;
  user_id: string;
  title: string;
  story_types: string[];
  body: string;
  time_period: string | null;
  began_text: string | null;
  ended_text: string | null;
  origin_province: string | null;
  origin_city: string | null;
  traveled_abroad: boolean | null;
  destination_country: string | null;
  destination_place: string | null;
  turning_point: string | null;
  current_situation: string | null;
  situation_rating: string | null;
  author_display: string;
  author_other_name: string | null;
  contact_allowed: boolean;
  visibility: StoryVisibility;
  status: StoryStatus;
  published_at: string | null;
  updated_at: string;
};

export type StoryMedia = {
  id: number;
  story_id: number;
  kind: "photo" | "video" | "document" | "link";
  url: string;
  caption: string | null;
  sort_order: number;
};

export const storyTypeOptions = [
  "My South African story",
  "Moving abroad",
  "Starting a new life",
  "Work / career",
  "Family",
  "Home / community",
  "Personal experience",
  "Success / achievement",
  "Something I learned",
  "Something I want people to know",
  "Other",
];

export const timePeriodOptions = [
  { value: "recent", label: "Recently" },
  { value: "within_year", label: "Within the last year" },
  { value: "one_to_five_years", label: "1–5 years ago" },
  { value: "five_to_ten_years", label: "5–10 years ago" },
  { value: "more_than_ten", label: "More than 10 years ago" },
  { value: "many_years", label: "Over many years" },
  { value: "ongoing", label: "Ongoing" },
  { value: "other", label: "Other / not sure" },
];

export const situationRatingOptions = [
  { value: "much_better", label: "Much better" },
  { value: "better", label: "Better" },
  { value: "about_same", label: "About the same" },
  { value: "more_difficult", label: "More difficult" },
  { value: "very_difficult", label: "Very difficult" },
  { value: "mixed", label: "Mixed" },
  { value: "prefer_not", label: "Prefer not to say" },
];

export const storyPrompts = [
  "What was life like before?",
  "What changed?",
  "Why did you make your decision?",
  "What happened next?",
  "How do you feel about it now?",
];

export function emptyStory(userId: string): Story {
  return {
    id: 0,
    user_id: userId,
    title: "",
    story_types: [],
    body: "",
    time_period: null,
    began_text: null,
    ended_text: null,
    origin_province: null,
    origin_city: null,
    traveled_abroad: null,
    destination_country: null,
    destination_place: null,
    turning_point: null,
    current_situation: null,
    situation_rating: null,
    author_display: "full_name",
    author_other_name: null,
    contact_allowed: false,
    visibility: "private",
    status: "draft",
    published_at: null,
    updated_at: "",
  };
}

function toStory(row: Record<string, unknown>): Story {
  return row as unknown as Story;
}

/* ---------- Owner queries ---------- */

export async function listMyStories(): Promise<Story[]> {
  const { data, error } = await getSupabase()
    .from("stories")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => toStory(r as Record<string, unknown>));
}

export async function getMyStory(id: number): Promise<Story | null> {
  const { data, error } = await getSupabase()
    .from("stories")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? toStory(data as Record<string, unknown>) : null;
}

/** Upsert a draft. Creates the row on first save and returns the story with its id. */
export async function saveStoryDraft(story: Story): Promise<Story> {
  const supabase = getSupabase();
  const payload = {
    user_id: story.user_id,
    title: story.title,
    story_types: story.story_types,
    body: story.body,
    time_period: story.time_period,
    began_text: story.began_text,
    ended_text: story.ended_text,
    origin_province: story.origin_province,
    origin_city: story.origin_city,
    traveled_abroad: story.traveled_abroad,
    destination_country: story.destination_country,
    destination_place: story.destination_place,
    turning_point: story.turning_point,
    current_situation: story.current_situation,
    situation_rating: story.situation_rating,
    author_display: story.author_display,
    author_other_name: story.author_other_name,
    contact_allowed: story.contact_allowed,
    visibility: story.visibility,
    status: story.status,
    published_at: story.published_at,
    updated_at: new Date().toISOString(),
  };

  if (story.id > 0) {
    const { error } = await supabase.from("stories").update(payload).eq("id", story.id);
    if (error) throw error;
    return story;
  }
  const { data, error } = await supabase.from("stories").insert(payload).select("id").single();
  if (error) throw error;
  return { ...story, id: data.id as number };
}

export async function deleteStory(id: number): Promise<void> {
  const { error } = await getSupabase().from("stories").delete().eq("id", id);
  if (error) throw error;
}

/* ---------- Media ---------- */

export async function listStoryMedia(storyId: number): Promise<StoryMedia[]> {
  const { data, error } = await getSupabase()
    .from("story_media")
    .select("*")
    .eq("story_id", storyId)
    .order("sort_order");
  if (error) throw error;
  return (data ?? []) as StoryMedia[];
}

export async function uploadStoryPhoto(
  userId: string,
  storyId: number,
  file: File,
): Promise<string> {
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${userId}/${storyId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await getSupabase()
    .storage.from("story-media")
    .upload(path, file, { contentType: file.type });
  if (error) throw error;
  const { data } = getSupabase().storage.from("story-media").getPublicUrl(path);
  return data.publicUrl;
}

export async function addStoryMedia(
  storyId: number,
  userId: string,
  media: { kind: StoryMedia["kind"]; url: string; caption?: string },
): Promise<StoryMedia> {
  const { data, error } = await getSupabase()
    .from("story_media")
    .insert({
      story_id: storyId,
      user_id: userId,
      kind: media.kind,
      url: media.url,
      caption: media.caption ?? null,
      sort_order: 0,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as StoryMedia;
}

export async function deleteStoryMedia(id: number): Promise<void> {
  const { error } = await getSupabase().from("story_media").delete().eq("id", id);
  if (error) throw error;
}

/* ---------- Public queries ---------- */

export async function listPublicStories(): Promise<PublicStoryCard[]> {
  const { data, error } = await getSupabase()
    .from("stories")
    .select(
      "id, title, story_types, body, time_period, began_text, ended_text, origin_province, origin_city, destination_country, destination_place, author_display, author_other_name, published_at",
    )
    .eq("status", "published")
    .eq("visibility", "public")
    .order("published_at", { ascending: false })
    .limit(60);
  if (error) throw error;
  return (data ?? []).map((row) => {
    const r = row as Record<string, unknown>;
    const body = String(r["body"] ?? "");
    return {
      id: r["id"] as number,
      title: String(r["title"] ?? "Untitled"),
      excerpt: body.length > 220 ? `${body.slice(0, 220)}…` : body,
      story_types: (r["story_types"] as string[]) ?? [],
      time_period: r["time_period"] as string | null,
      began_text: r["began_text"] as string | null,
      ended_text: r["ended_text"] as string | null,
      origin_province: r["origin_province"] as string | null,
      origin_city: r["origin_city"] as string | null,
      destination_country: r["destination_country"] as string | null,
      destination_place: r["destination_place"] as string | null,
      byline: bylineFor(r),
      photo_count_placeholder: 0,
    } satisfies PublicStoryCard;
  });
}

export type PublicStoryCard = {
  id: number;
  title: string;
  excerpt: string;
  story_types: string[];
  time_period: string | null;
  began_text: string | null;
  ended_text: string | null;
  origin_province: string | null;
  origin_city: string | null;
  destination_country: string | null;
  destination_place: string | null;
  byline: string;
  photo_count_placeholder: number;
};

function bylineFor(r: Record<string, unknown>): string {
  const mode = r["author_display"] as string | undefined;
  const other = (r["author_other_name"] as string | null)?.trim();
  if (mode === "anonymous" || !other) return "Anonymous";
  return other;
}

export async function getPublicStory(id: number): Promise<{
  story: Story;
  media: StoryMedia[];
} | null> {
  const supabase = getSupabase();
  const { data: story, error } = await supabase
    .from("stories")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .eq("visibility", "public")
    .maybeSingle();
  if (error) throw error;
  if (!story) return null;
  const { data: media, error: mErr } = await supabase
    .from("story_media")
    .select("*")
    .eq("story_id", id)
    .order("sort_order");
  if (mErr) throw mErr;
  return {
    story: toStory(story as Record<string, unknown>),
    media: (media ?? []) as StoryMedia[],
  };
}
