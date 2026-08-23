import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/dashboard/ComingSoon";

export const Route = createFileRoute("/dashboard/documents")({
  head: () => ({ meta: [{ title: "My Documents — Amerikaners" }] }),
  component: () => <ComingSoon section="My Documents" />,
});
