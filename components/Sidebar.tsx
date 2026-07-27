"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const navItems = [
  { href: "/dashboard", icon: "📊", label: "Dashboard", section: "OVERVIEW" },
  { href: "/clubs", icon: "🏛️", label: "Clubs", section: "MANAGEMENT" },
  { href: "/members", icon: "👥", label: "Members", section: "MANAGEMENT" },
  { href: "/events", icon: "🎉", label: "Events", section: "MANAGEMENT" },
  { href: "/budgets", icon: "💰", label: "Budget", section: "FINANCE" },
  { href: "/expenses", icon: "📋", label: "Expenses", section: "FINANCE" },
  { href: "/sponsors", icon: "🤝", label: "Sponsors", section: "FINANCE" },
  { href: "/tasks", icon: "✅", label: "Task Checklist", section: "TOOLS" },
  { href: "/feedback", icon: "⭐", label: "Feedback", section: "TOOLS" },
  { href: "/reports", icon: "📄", label: "Reports", section: "TOOLS" },
];

const sections = ["OVERVIEW", "MANAGEMENT", "FINANCE", "TOOLS"];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-inner">
          <div className="sidebar-logo-icon">🏫</div>
          <div className="sidebar-logo-text">
            <h1>ClubSync</h1>
            <span>Budget Management</span>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {sections.map((section) => {
          const items = navItems.filter((n) => n.section === section);
          return (
            <div key={section}>
              <div className="sidebar-section-label">{section}</div>
              {items.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`sidebar-link ${isActive ? "active" : ""}`}
                  >
                    <span style={{ fontSize: "16px" }}>{item.icon}</span>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button className="sidebar-footer-btn" onClick={handleLogout} id="logout-btn">
          <span>🚪</span> Logout
        </button>
      </div>
    </aside>
  );
}
