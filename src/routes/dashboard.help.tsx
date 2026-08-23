import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/dashboard/ComingSoon";

export const Route = createFileRoute("/dashboard/help")({
  head: () => ({ meta: [{ title: "Help — Amerikaners" }] }),
  component: () => <ComingSoon section="Help" />,
});
