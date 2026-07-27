"use client";
import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell,
} from "recharts";

type DashboardData = {
  totalClubs: number;
  totalMembers: number;
  upcomingEvents: number;
  totalBudget: number;
  totalExpenses: number;
  remainingBudget: number;
  completedTasks: number;
  pendingTasks: number;
  avgFeedbackRating: number;
  totalFeedback: number;
  recentEvent: { name: string; club: { name: string }; status: string } | null;
  recentExpense: { category: string; amount: number; event: { name: string } } | null;
  recentSponsor: { companyName: string; contributionAmount: number; event: { name: string } } | null;
  eventsByMonth: { month: string; count: number }[];
  clubBudgetData: { name: string; budget: number }[];
  budgetVsExpenses: { name: string; budget: number; expenses: number }[];
  topClub: { name: string; completedEvents: number; totalEvents: number; avgRating: string; overspend: string } | null;
};

const COLORS = ["#6366f1", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  }, []);

  if (loading) return <div className="loading-spinner" />;
  if (!data) return <p>Failed to load dashboard.</p>;

  const utilization = data.totalBudget > 0 ? (data.totalExpenses / data.totalBudget) * 100 : 0;
  const progressColor = utilization > 100 ? "red" : utilization > 80 ? "orange" : "green";

  return (
    <div>
      {/* Stat Cards */}
      <div className="stat-grid">
        <StatCard icon="🏛️" label="Total Clubs" value={data.totalClubs} color="blue" />
        <StatCard icon="👥" label="Total Members" value={data.totalMembers} color="purple" />
        <StatCard icon="🎉" label="Upcoming Events" value={data.upcomingEvents} color="cyan" />
        <StatCard icon="💰" label="Total Budget" value={`₹${(data.totalBudget).toLocaleString("en-IN")}`} color="green" />
        <StatCard icon="📋" label="Total Expenses" value={`₹${(data.totalExpenses).toLocaleString("en-IN")}`} color="orange" />
        <StatCard icon="💵" label="Remaining Budget" value={`₹${(data.remainingBudget).toLocaleString("en-IN")}`} color={data.remainingBudget < 0 ? "red" : "green"} />
      </div>

      {/* Budget Utilization */}
      <div className="card mb-4 mt-4" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <span className="card-title">Budget Utilization</span>
          <span className={`badge ${utilization > 100 ? "badge-red" : utilization > 80 ? "badge-orange" : "badge-green"}`}>
            {utilization.toFixed(1)}%
          </span>
        </div>
        {utilization > 100 && (
          <div className="alert alert-danger">⚠ Budget Exceeded! Expenses surpass allocated budget.</div>
        )}
        <div className="progress-bar">
          <div
            className={`progress-fill ${progressColor}`}
            style={{ width: `${Math.min(utilization, 100)}%` }}
          />
        </div>
        <div className="flex justify-between mt-4" style={{ marginTop: "8px", fontSize: "12px", color: "var(--text-muted)" }}>
          <span>₹0</span>
          <span>Spent: ₹{data.totalExpenses.toLocaleString("en-IN")} / ₹{data.totalBudget.toLocaleString("en-IN")}</span>
        </div>
      </div>

      {/* Top Club + Task Stats */}
      <div className="charts-grid" style={{ marginBottom: "16px" }}>
        <div>
          {data.topClub ? (
            <div className="top-club-card">
              <h3>🏆 Best Managed Club</h3>
              <h2>{data.topClub.name}</h2>
              <div className="top-club-stats">
                <div className="top-club-stat">
                  <span>Events Done</span>
                  <span>{data.topClub.completedEvents}/{data.topClub.totalEvents}</span>
                </div>
                <div className="top-club-stat">
                  <span>Avg Rating</span>
                  <span>⭐ {data.topClub.avgRating}</span>
                </div>
                <div className="top-club-stat">
                  <span>Overspend</span>
                  <span>₹{Number(data.topClub.overspend).toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="card" style={{ textAlign: "center", padding: "40px" }}>
              <p style={{ color: "var(--text-muted)" }}>Add clubs to see top performer</p>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Task Overview</span>
          </div>
          <div style={{ display: "flex", gap: "16px" }}>
            <div style={{ flex: 1, textAlign: "center", padding: "16px", background: "rgba(16,185,129,0.08)", borderRadius: "8px" }}>
              <div style={{ fontSize: "28px", fontWeight: 700, color: "var(--success)" }}>{data.completedTasks}</div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>✅ Completed</div>
            </div>
            <div style={{ flex: 1, textAlign: "center", padding: "16px", background: "rgba(245,158,11,0.08)", borderRadius: "8px" }}>
              <div style={{ fontSize: "28px", fontWeight: 700, color: "var(--warning)" }}>{data.pendingTasks}</div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>⏳ Pending</div>
            </div>
            <div style={{ flex: 1, textAlign: "center", padding: "16px", background: "rgba(99,102,241,0.08)", borderRadius: "8px" }}>
              <div style={{ fontSize: "28px", fontWeight: 700, color: "var(--primary)" }}>{data.avgFeedbackRating ? Number(data.avgFeedbackRating).toFixed(1) : "N/A"}</div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>⭐ Avg Rating</div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid" style={{ marginBottom: "16px" }}>
        <div className="chart-card">
          <h3>💸 Budget vs Expenses</h3>
          {data.budgetVsExpenses.length === 0 ? (
            <div className="empty-state" style={{ padding: "30px" }}><p>No data yet</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.budgetVsExpenses}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: any) => `₹${Number(v || 0).toLocaleString("en-IN")}`} />
                <Legend />
                <Bar dataKey="budget" name="Budget" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <h3>📅 Events per Month</h3>
          {data.eventsByMonth.length === 0 ? (
            <div className="empty-state" style={{ padding: "30px" }}><p>No data yet</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data.eventsByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="count" name="Events" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: "#8b5cf6", r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Club Budget Pie + Recent Activity */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3>🏛️ Club-wise Budget</h3>
          {data.clubBudgetData.filter((c) => c.budget > 0).length === 0 ? (
            <div className="empty-state" style={{ padding: "30px" }}><p>No budget allocated</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={data.clubBudgetData.filter((c) => c.budget > 0)}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="budget"
                  nameKey="name"
                  label={({ name, percent }: any) => `${name || ""} ${((percent || 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {data.clubBudgetData.filter(c => c.budget > 0).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: any) => `₹${Number(v || 0).toLocaleString("en-IN")}`} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card" style={{ padding: "20px" }}>
          <div className="card-header">
            <span className="card-title">📋 Recent Activity</span>
          </div>
          <div className="activity-list">
            {data.recentEvent && (
              <div className="activity-item">
                <div className="activity-icon stat-icon cyan">🎉</div>
                <div className="activity-text">
                  <strong>{data.recentEvent.name}</strong>
                  <span>Event · {data.recentEvent.club?.name} · {data.recentEvent.status}</span>
                </div>
              </div>
            )}
            {data.recentExpense && (
              <div className="activity-item">
                <div className="activity-icon stat-icon orange">📋</div>
                <div className="activity-text">
                  <strong>₹{data.recentExpense.amount.toLocaleString("en-IN")} – {data.recentExpense.category}</strong>
                  <span>Expense · {data.recentExpense.event?.name}</span>
                </div>
              </div>
            )}
            {data.recentSponsor && (
              <div className="activity-item">
                <div className="activity-icon stat-icon green">🤝</div>
                <div className="activity-text">
                  <strong>{data.recentSponsor.companyName}</strong>
                  <span>Sponsor · ₹{data.recentSponsor.contributionAmount.toLocaleString("en-IN")} · {data.recentSponsor.event?.name}</span>
                </div>
              </div>
            )}
            {!data.recentEvent && !data.recentExpense && !data.recentSponsor && (
              <div className="empty-state" style={{ padding: "20px" }}>
                <p>No recent activity. Start by adding clubs and events.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: string | number; color: string }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`} style={{ fontSize: "22px" }}>{icon}</div>
      <div className="stat-info">
        <div className="stat-label">{label}</div>
        <div className="stat-value" style={{ fontSize: typeof value === "string" && value.length > 8 ? "18px" : "24px" }}>{value}</div>
      </div>
    </div>
  );
}
