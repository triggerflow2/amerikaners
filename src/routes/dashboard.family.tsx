import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/dashboard/ComingSoon";

export const Route = createFileRoute("/dashboard/family")({
  head: () => ({ meta: [{ title: "My Family — Amerikaners" }] }),
  component: () => <ComingSoon section="My Family" />,
});
