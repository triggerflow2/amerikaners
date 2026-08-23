import { getSupabase } from "./supabase";

export type ResourceStage = "before_departure" | "first_90_days" | "path_forward";
export type SourceType = "official" | "amerikaners" | "community";
export type OfficialLink = { label: string; url: string };

export type Resource = {
  id: number;
  slug: string;
  title: string;
  stage: ResourceStage;
  summary: string;
  read_minutes: number;
  source_type: SourceType;
  official_links: OfficialLink[];
  last_reviewed_at: string;
};

export type ResourceSection = { id: number; title: string; body: string };
export type ResourceTask = { id: number; resource_id: number; label: string };

export const stageLabels: Record<ResourceStage, string> = {
  before_departure: "Before You Leave South Africa",
  first_90_days: "Your First 90 Days",
  path_forward: "Your Path Forward",
};

export async function listResources(): Promise<Resource[]> {
  const { data, error } = await getSupabase().from("resources").select("*").order("sort_order");
  if (error) throw error;
  return (data ?? []) as Resource[];
}

export async function getResourceDetail(slug: string): Promise<{
  resource: Resource;
  sections: ResourceSection[];
  tasks: ResourceTask[];
}> {
  const supabase = getSupabase();
  const { data: resource, error: rErr } = await supabase
    .from("resources")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (rErr) throw rErr;
  if (!resource) throw new Error("Resource not found");

  const [{ data: sections, error: sErr }, { data: tasks, error: tErr }] = await Promise.all([
    supabase
      .from("resource_sections")
      .select("id, title, body")
      .eq("resource_id", resource.id)
      .order("sort_order"),
    supabase.from("resource_tasks").select("*").eq("resource_id", resource.id).order("sort_order"),
  ]);
  if (sErr || tErr) throw sErr ?? tErr;

  return {
    resource: resource as Resource,
    sections: (sections ?? []) as ResourceSection[],
    tasks: (tasks ?? []) as ResourceTask[],
  };
}

export async function loadTaskCounts(): Promise<Record<number, number>> {
  const { data, error } = await getSupabase().from("resource_tasks").select("resource_id");
  if (error) throw error;
  return (data ?? []).reduce<Record<number, number>>((acc, row) => {
    const id = row.resource_id as number;
    acc[id] = (acc[id] ?? 0) + 1;
    return acc;
  }, {});
}

/* ---------- User progress ---------- */

export type Progress = {
  completedResources: number[];
  completedTasks: number[];
};

const emptyProgress: Progress = { completedResources: [], completedTasks: [] };

export async function loadProgress(): Promise<Progress> {
  const supabase = getSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return emptyProgress;

  const [resRes, taskRes] = await Promise.all([
    supabase.from("user_resource_progress").select("resource_id").eq("user_id", user.id),
    supabase.from("user_task_progress").select("task_id").eq("user_id", user.id),
  ]);
  if (resRes.error) throw resRes.error;
  if (taskRes.error) throw taskRes.error;

  return {
    completedResources: (resRes.data ?? []).map((r) => r.resource_id as number),
    completedTasks: (taskRes.data ?? []).map((t) => t.task_id as number),
  };
}

async function requireUserId(): Promise<string> {
  const {
    data: { user },
  } = await getSupabase().auth.getUser();
  if (!user) throw new Error("Sign in to track your progress.");
  return user.id;
}

export async function toggleResourceComplete(resourceId: number, complete: boolean): Promise<void> {
  const userId = await requireUserId();
  if (complete) {
    const { error } = await getSupabase()
      .from("user_resource_progress")
      .upsert({ user_id: userId, resource_id: resourceId });
    if (error) throw error;
  } else {
    const { error } = await getSupabase()
      .from("user_resource_progress")
      .delete()
      .eq("user_id", userId)
      .eq("resource_id", resourceId);
    if (error) throw error;
  }
}

export async function toggleTaskComplete(taskId: number, complete: boolean): Promise<void> {
  const userId = await requireUserId();
  if (complete) {
    const { error } = await getSupabase()
      .from("user_task_progress")
      .upsert({ user_id: userId, task_id: taskId });
    if (error) throw error;
  } else {
    const { error } = await getSupabase()
      .from("user_task_progress")
      .delete()
      .eq("user_id", userId)
      .eq("task_id", taskId);
    if (error) throw error;
  }
}
