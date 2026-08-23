import { getSupabase } from "./supabase";

export type IncidentReport = {
  id: number;
  user_id: string;
  on_behalf: string | null;
  affected_description: string | null;
  when_known: string | null;
  when_text: string | null;
  province: string | null;
  city: string | null;
  place_type: string | null;
  narrative: string;
  involved: string[];
  motivation: string[];
  motivation_detail: string | null;
  impacts: string[];
  aftermath: string | null;
  evidence: string[];
  evidence_note: string | null;
  status: "draft" | "submitted";
  submitted_at: string | null;
  updated_at: string;
};

export const involvedOptions = [
  "Government official / institution",
  "Police / law enforcement",
  "Employer / workplace",
  "School / university",
  "Private individual(s)",
  "Organized group",
  "Unknown / I don't know",
  "Other",
];

export const motivationOptions = [
  "My race",
  "My ethnicity",
  "My religion",
  "My nationality",
  "My political views",
  "Membership of a particular social group",
  "I'm unsure",
];

export const impactOptions = [
  "Physical harm",
  "Threats",
  "Loss of employment/income",
  "Property-related harm",
  "Discrimination",
  "Intimidation",
  "Forced relocation",
  "Fear for my family's safety",
  "Emotional / psychological impact",
  "Loss of access/opportunity",
  "Legal consequences",
  "Other",
];

export const evidenceOptions = [
  "Police report",
  "Case number",
  "Medical records",
  "Photographs/video",
  "Messages/emails",
  "Witnesses",
  "News reports",
  "Employment records",
  "Property records",
  "Court/legal documents",
  "Nothing yet",
  "Other",
];

export const placeTypeOptions = [
  { value: "home_property", label: "Home / property" },
  { value: "workplace", label: "Workplace" },
  { value: "school_university", label: "School / university" },
  { value: "public_place", label: "Public place" },
  { value: "on_the_road", label: "On the road" },
  { value: "farm_agricultural", label: "Farm / agricultural property" },
  { value: "government_facility", label: "Government facility" },
  { value: "online", label: "Online" },
  { value: "other", label: "Other" },
];

export function emptyIncidentReport(userId: string): IncidentReport {
  return {
    id: 0,
    user_id: userId,
    on_behalf: null,
    affected_description: null,
    when_known: null,
    when_text: null,
    province: null,
    city: null,
    place_type: null,
    narrative: "",
    involved: [],
    motivation: [],
    motivation_detail: null,
    impacts: [],
    aftermath: null,
    evidence: [],
    evidence_note: null,
    status: "draft",
    submitted_at: null,
    updated_at: "",
  };
}

export async function listMyIncidentReports(): Promise<IncidentReport[]> {
  const { data, error } = await getSupabase()
    .from("incident_reports")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as IncidentReport[];
}

export async function getMyIncidentReport(id: number): Promise<IncidentReport | null> {
  const { data, error } = await getSupabase()
    .from("incident_reports")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? (data as unknown as IncidentReport) : null;
}

export async function saveIncidentDraft(report: IncidentReport): Promise<IncidentReport> {
  const supabase = getSupabase();
  const payload = {
    user_id: report.user_id,
    on_behalf: report.on_behalf,
    affected_description: report.affected_description,
    when_known: report.when_known,
    when_text: report.when_text,
    province: report.province,
    city: report.city,
    place_type: report.place_type,
    narrative: report.narrative,
    involved: report.involved,
    motivation: report.motivation,
    motivation_detail: report.motivation_detail,
    impacts: report.impacts,
    aftermath: report.aftermath,
    evidence: report.evidence,
    evidence_note: report.evidence_note,
    status: report.status,
    submitted_at: report.submitted_at,
    updated_at: new Date().toISOString(),
  };

  if (report.id > 0) {
    const { error } = await supabase.from("incident_reports").update(payload).eq("id", report.id);
    if (error) throw error;
    return report;
  }
  const { data, error } = await supabase
    .from("incident_reports")
    .insert(payload)
    .select("id")
    .single();
  if (error) throw error;
  return { ...report, id: data.id as number };
}
