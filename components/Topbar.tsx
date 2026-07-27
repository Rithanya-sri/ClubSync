"use client";
import { usePathname } from "next/navigation";

const PAGE_TITLES: Record<string, { title: string; desc: string }> = {
  "/dashboard": { title: "Dashboard", desc: "Welcome back, Admin!" },
  "/clubs": { title: "Club Management", desc: "Manage all college clubs" },
  "/members": { title: "Members", desc: "Manage club members" },
  "/events": { title: "Events", desc: "Manage events and activities" },
  "/budgets": { title: "Budget Management", desc: "Track event budgets" },
  "/expenses": { title: "Expense Tracker", desc: "Track and categorize expenses" },
  "/sponsors": { title: "Sponsors", desc: "Manage event sponsors" },
  "/tasks": { title: "Task Checklist", desc: "Track event tasks" },
  "/feedback": { title: "Feedback", desc: "View student feedback and ratings" },
  "/reports": { title: "Reports", desc: "Generate and export reports" },
};

export default function Topbar() {
  const pathname = usePathname();
  const info = PAGE_TITLES[pathname] ?? { title: "ClubSync", desc: "Smart Budget Management" };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h2>{info.title}</h2>
        <p>{info.desc}</p>
      </div>
      <div className="topbar-right">
        <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>🕐 {new Date().toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" })}</span>
        <div className="topbar-avatar">A</div>
      </div>
    </header>
  );
}
