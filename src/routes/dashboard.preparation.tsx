import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/dashboard/ComingSoon";

export const Route = createFileRoute("/dashboard/preparation")({
  head: () => ({ meta: [{ title: "My Preparation — Amerikaners" }] }),
  component: () => <ComingSoon section="My Preparation" />,
});
