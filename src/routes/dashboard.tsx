import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { Header } from "@/components/site/Header";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";

const title = "My account — Amerikaners";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: "Your Amerikaners account dashboard." },
      { property: "og:title", content: title },
    ],
  }),
  component: DashboardLayout,
});

function DashboardLayout() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate({ to: "/" });
    }
  }, [loading, user, navigate]);

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-navy-deep">
        <p className="eyebrow">Loading&hellip;</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-navy-deep">
      <div className="stripe-band h-2 w-full" aria-hidden="true" />
      <div className="mx-auto w-full max-w-[1400px] px-6 pt-8 md:px-14">
        <Header onMenu={() => setDrawerOpen(true)} />
      </div>

      <div className="mx-auto flex w-full max-w-[1400px] md:px-14">
        <DashboardSidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
        <div className="min-w-0 flex-1 px-6 pb-24 pt-12 md:px-14 lg:pl-14">
          <Outlet />
        </div>
      </div>
    </main>
  );
}
