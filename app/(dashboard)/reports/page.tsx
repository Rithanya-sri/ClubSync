"use client";
import { useEffect, useState } from "react";

type ReportData = {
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
  clubBudgetData: { name: string; budget: number }[];
  budgetVsExpenses: { name: string; budget: number; expenses: number }[];
  eventsByMonth: { month: string; count: number }[];
};

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="loading-spinner" />;
  if (!data) return <div className="empty-state">Failed to load report data.</div>;

  const utilization = data.totalBudget > 0 ? (data.totalExpenses / data.totalBudget) * 100 : 0;

  return (
    <div className="report-page">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1>System Reports</h1>
          <p>Comprehensive overview of club activities and finances.</p>
        </div>
        <button className="btn btn-primary" onClick={() => window.print()}>
          <span>🖨️</span> Print Report
        </button>
      </div>

      <div className="card mb-4">
        <div className="report-section">
          <h2>Financial Summary</h2>
          <div className="stat-grid" style={{ marginTop: "16px" }}>
            <div className="stat-card">
              <div className="stat-info">
                <div className="stat-label">Total Allocated Budget</div>
                <div className="stat-value text-success">₹{data.totalBudget.toLocaleString("en-IN")}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-info">
                <div className="stat-label">Total Expenses</div>
                <div className="stat-value text-danger">₹{data.totalExpenses.toLocaleString("en-IN")}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-info">
                <div className="stat-label">Remaining Balance</div>
                <div className="stat-value text-primary">₹{data.remainingBudget.toLocaleString("en-IN")}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-info">
                <div className="stat-label">Budget Utilization</div>
                <div className="stat-value">{utilization.toFixed(1)}%</div>
              </div>
            </div>
          </div>
        </div>

        <div className="report-section mt-6">
          <h2>Club Budget vs Expenses</h2>
          <div className="table-wrapper mt-4">
            <table>
              <thead>
                <tr>
                  <th>Club Name</th>
                  <th>Budget Allocated</th>
                  <th>Total Expenses</th>
                  <th>Remaining</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.budgetVsExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center">No data available</td>
                  </tr>
                ) : (
                  data.budgetVsExpenses.map((club, idx) => {
                    const remaining = club.budget - club.expenses;
                    const isOver = remaining < 0;
                    return (
                      <tr key={idx}>
                        <td className="td-primary">{club.name}</td>
                        <td>₹{club.budget.toLocaleString("en-IN")}</td>
                        <td>₹{club.expenses.toLocaleString("en-IN")}</td>
                        <td className={isOver ? "text-danger font-bold" : "text-success font-bold"}>
                          ₹{remaining.toLocaleString("en-IN")}
                        </td>
                        <td>
                          {isOver ? (
                            <span className="badge badge-red">Over Budget</span>
                          ) : (
                            <span className="badge badge-green">On Track</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="report-section">
          <h2>Activity & Engagement Summary</h2>
          <div className="stat-grid" style={{ marginTop: "16px" }}>
            <div className="stat-card">
              <div className="stat-info">
                <div className="stat-label">Total Clubs</div>
                <div className="stat-value">{data.totalClubs}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-info">
                <div className="stat-label">Total Members</div>
                <div className="stat-value">{data.totalMembers}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-info">
                <div className="stat-label">Upcoming Events</div>
                <div className="stat-value">{data.upcomingEvents}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-info">
                <div className="stat-label">Avg Feedback Rating</div>
                <div className="stat-value">⭐ {data.avgFeedbackRating ? Number(data.avgFeedbackRating).toFixed(1) : "N/A"}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
