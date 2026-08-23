import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { dashboardNav } from "./nav";
import { Star } from "../home/Star";

const itemClass =
  "group relative flex items-center gap-3 border-t border-border px-6 py-4 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:bg-navy hover:text-parchment aria-[current=page]:bg-navy aria-[current=page]:text-brass";

function NavItems({ onNavigate }: { onNavigate: () => void }) {
  return (
    <nav className="border-b border-border">
      {dashboardNav.map((item) => (
        <Link key={item.to} to={item.to} onClick={onNavigate} className={itemClass}>
          <Star className="h-3 w-3 shrink-0 text-brass-dim/40 transition-colors group-hover:text-brass-dim aria-[current=page]:text-flag-red" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function DashboardSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden w-[260px] shrink-0 lg:block" aria-label="Dashboard sections">
        <NavItems onNavigate={onClose} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-navy-deep/80 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onClose}
              aria-hidden="true"
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[280px] overflow-y-auto bg-navy-deep shadow-panel lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label="Dashboard menu"
            >
              <div className="stripe-band h-1.5 w-full" aria-hidden="true" />
              <div className="flex items-center justify-between px-6 py-5">
                <span className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-flag-red" />
                  <span className="eyebrow">Menu</span>
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close menu"
                  className="font-mono text-sm text-muted-foreground transition-colors hover:text-flag-red"
                >
                  ✕
                </button>
              </div>
              <NavItems onNavigate={onClose} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
