/** Human labels for the coarse time-period values used by stories and incidents. */
export const timePeriodLabels: Record<string, string> = {
  recent: "Recently",
  within_year: "Within the last year",
  one_to_five_years: "1–5 years ago",
  five_to_ten_years: "5–10 years ago",
  more_than_ten: "10+ years ago",
  many_years: "Over many years",
  ongoing: "Ongoing",
  other: "",
};

export function periodLabel(value: string | null | undefined): string {
  if (!value) return "";
  return timePeriodLabels[value] ?? "";
}
