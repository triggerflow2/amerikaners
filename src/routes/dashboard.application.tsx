import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/dashboard/ComingSoon";

export const Route = createFileRoute("/dashboard/application")({
  head: () => ({ meta: [{ title: "My USRAP Application — Amerikaners" }] }),
  component: () => <ComingSoon section="My USRAP Application" />,
});
