import { getSupabase } from "./supabase";

export type EligibilityProfile = {
  nationality: "yes" | "no" | null;
  location: "south_africa" | "united_states" | "other" | null;
  age: number | null;
  ethnicity: "afrikaner" | "racial_minority" | "neither" | "unsure" | null;
  has_incident: "yes" | "no" | "unsure" | null;
  status: "in_progress" | "complete";
};

export type Incident = {
  id?: number;
  when_text: string;
  where_province: string;
  where_city: string;
  narrative: string;
  involved: string[];
  grounds: string[];
  impacts: string[];
  evidence: string[];
};

export const emptyProfile: EligibilityProfile = {
  nationality: null,
  location: null,
  age: null,
  ethnicity: null,
  has_incident: null,
  status: "in_progress",
};

export function emptyIncident(): Incident {
  return {
    when_text: "",
    where_province: "",
    where_city: "",
    narrative: "",
    involved: [],
    grounds: [],
    impacts: [],
    evidence: [],
  };
}

export async function loadEligibility(): Promise<{
  profile: EligibilityProfile;
  incidents: Incident[];
}> {
  const supabase = getSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");

  const [profileRes, incidentsRes] = await Promise.all([
    supabase.from("eligibility_profiles").select("*").eq("user_id", user.id).maybeSingle(),
    supabase
      .from("persecution_incidents")
      .select("*")
      .eq("user_id", user.id)
      .order("id", { ascending: true }),
  ]);

  if (profileRes.error) throw profileRes.error;
  if (incidentsRes.error) throw incidentsRes.error;

  const row = profileRes.data;
  const profile: EligibilityProfile = row
    ? {
        nationality: (row.nationality as EligibilityProfile["nationality"]) ?? null,
        location: (row.location as EligibilityProfile["location"]) ?? null,
        age: (row.age as number) ?? null,
        ethnicity: (row.ethnicity as EligibilityProfile["ethnicity"]) ?? null,
        has_incident: (row.has_incident as EligibilityProfile["has_incident"]) ?? null,
        status: (row.status as EligibilityProfile["status"]) ?? "in_progress",
      }
    : emptyProfile;

  const incidents: Incident[] = (incidentsRes.data ?? []).map((r) => ({
    id: r.id as number,
    when_text: (r.when_text as string) ?? "",
    where_province: (r.where_province as string) ?? "",
    where_city: (r.where_city as string) ?? "",
    narrative: (r.narrative as string) ?? "",
    involved: (r.involved as string[]) ?? [],
    grounds: (r.grounds as string[]) ?? [],
    impacts: (r.impacts as string[]) ?? [],
    evidence: (r.evidence as string[]) ?? [],
  }));

  return { profile, incidents };
}

export async function saveProfile(patch: Partial<EligibilityProfile>): Promise<void> {
  const supabase = getSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");

  const { error } = await supabase
    .from("eligibility_profiles")
    .upsert({ user_id: user.id, ...patch, updated_at: new Date().toISOString() });

  if (error) throw error;
}

export async function saveIncident(incident: Incident): Promise<Incident> {
  const supabase = getSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");

  const payload = {
    when_text: incident.when_text,
    where_province: incident.where_province,
    where_city: incident.where_city,
    narrative: incident.narrative,
    involved: incident.involved,
    grounds: incident.grounds,
    impacts: incident.impacts,
    evidence: incident.evidence,
  };

  if (incident.id != null) {
    const { error } = await supabase
      .from("persecution_incidents")
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq("id", incident.id);
    if (error) throw error;
    return incident;
  }

  const { data, error } = await supabase
    .from("persecution_incidents")
    .insert({ user_id: user.id, ...payload })
    .select("id")
    .single();
  if (error) throw error;
  return { ...incident, id: data.id as number };
}

export async function deleteIncident(id: number): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from("persecution_incidents").delete().eq("id", id);
  if (error) throw error;
}

/* ---------- Readiness ---------- */

export type ReadinessRow = {
  label: string;
  state: "done" | "partial" | "none";
  detail: string;
};

export type Readiness = {
  rows: ReadinessRow[];
  percent: number;
};

export function computeReadiness(profile: EligibilityProfile, incidents: Incident[]): Readiness {
  const criteria = [
    profile.nationality !== null,
    profile.location !== null,
    profile.age !== null,
    profile.ethnicity !== null,
    profile.has_incident !== null,
  ];
  const answered = criteria.filter(Boolean).length;

  const storyComplete =
    incidents.length > 0 &&
    incidents.some(
      (i) =>
        i.narrative.trim().length >= 40 &&
        i.grounds.length > 0 &&
        i.impacts.length > 0 &&
        i.when_text.trim() !== "",
    );
  const storyStarted = incidents.length > 0;

  const percent = Math.round((answered / 5) * 60 + (storyComplete ? 40 : storyStarted ? 20 : 0));

  const rows: ReadinessRow[] = [
    {
      label: "Eligibility",
      state: answered === 5 ? "done" : answered > 0 ? "partial" : "none",
      detail: `${answered}/5 basic criteria answered`,
    },
    {
      label: "Persecution account",
      state: storyComplete ? "done" : storyStarted ? "partial" : "none",
      detail:
        incidents.length === 0
          ? "No incidents recorded yet"
          : `${incidents.length} incident${incidents.length === 1 ? "" : "s"} recorded`,
    },
    {
      label: "Official questionnaire",
      state: "none",
      detail: "Not started — link provided after your assessment",
    },
  ];

  return { rows, percent };
}
