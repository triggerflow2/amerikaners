export type DashboardNavItem = {
  to: string;
  label: string;
};

export const dashboardNav: DashboardNavItem[] = [
  { to: "/dashboard", label: "Overview" },
  { to: "/dashboard/eligibility", label: "My Eligibility" },
  { to: "/dashboard/stories", label: "My Stories" },
  { to: "/dashboard/family", label: "My Family" },
  { to: "/dashboard/documents", label: "My Documents" },
  { to: "/dashboard/application", label: "My USRAP Application" },
  { to: "/dashboard/preparation", label: "My Preparation" },
  { to: "/dashboard/messages", label: "Messages" },
  { to: "/dashboard/resources", label: "Resources" },
  { to: "/dashboard/help", label: "Help" },
];
