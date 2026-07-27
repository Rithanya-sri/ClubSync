"use client";
import { useEffect, useState } from "react";
import { toast } from "@/components/ToastProvider";

type Budget = {
  id: number;
  eventId: number;
  allocatedBudget: number;
  sponsorAmount: number;
  estimatedExpense: number;
  event?: { name: string; expenses?: { amount: number }[] };
};
type Event = { id: number; name: string };

const EMPTY = { eventId: 0, allocatedBudget: 0, sponsorAmount: 0, estimatedExpense: 0 };

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => {
    fetch("/api/budgets").then((r) => r.json()).then(setBudgets).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    fetch("/api/events").then((r) => r.json()).then(setEvents);
  }, []);

  function openAdd() {
    setForm({ ...EMPTY, eventId: events[0]?.id ?? 0 });
    setEditing(null); setShowModal(true);
  }
  function openEdit(b: Budget) {
    setForm({ eventId: b.eventId, allocatedBudget: b.allocatedBudget, sponsorAmount: b.sponsorAmount, estimatedExpense: b.estimatedExpense });
    setEditing(b); setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const url = editing ? `/api/budgets/${editing.id}` : "/api/budgets";
    const res = await fetch(url, { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { toast(editing ? "Budget updated!" : "Budget created!"); load(); setShowModal(false); }
    else { const d = await res.json(); toast(d.error || "Error saving budget", "error"); }
    setSaving(false);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this budget?")) return;
    const res = await fetch(`/api/budgets/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Budget deleted"); load(); }
    else toast("Error deleting", "error");
  }

  const totalBudget = budgets.reduce((s, b) => s + b.allocatedBudget + b.sponsorAmount, 0);
  const totalSpent = budgets.reduce((s, b) => s + (b.event?.expenses?.reduce((a, x) => a + x.amount, 0) ?? 0), 0);

  return (
    <div>
      <div className="page-header">
        <h1>Budget Management</h1>
        <p>Allocate and track event budgets</p>
      </div>

      {/* Summary */}
      <div className="stat-grid" style={{ marginBottom: "16px" }}>
        <div className="stat-card">
          <div className="stat-icon blue" style={{ fontSize: "22px" }}>💰</div>
          <div className="stat-info"><div className="stat-label">Total Allocated</div><div className="stat-value" style={{ fontSize: "18px" }}>₹{totalBudget.toLocaleString("en-IN")}</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange" style={{ fontSize: "22px" }}>📋</div>
          <div className="stat-info"><div className="stat-label">Total Spent</div><div className="stat-value" style={{ fontSize: "18px" }}>₹{totalSpent.toLocaleString("en-IN")}</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green" style={{ fontSize: "22px" }}>💵</div>
          <div className="stat-info"><div className="stat-label">Remaining</div><div className="stat-value" style={{ fontSize: "18px", color: totalBudget - totalSpent < 0 ? "var(--danger)" : undefined }}>₹{(totalBudget - totalSpent).toLocaleString("en-IN")}</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple" style={{ fontSize: "22px" }}>📊</div>
          <div className="stat-info"><div className="stat-label">Utilization</div><div className="stat-value" style={{ fontSize: "18px" }}>{totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : 0}%</div></div>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-left" />
        <button className="btn btn-primary" onClick={openAdd} id="add-budget-btn">+ Add Budget</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>#</th><th>Event</th><th>Allocated (₹)</th><th>Sponsor (₹)</th><th>Total Budget</th><th>Actual Spent</th><th>Available</th><th>Utilization</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (<tr><td colSpan={9}><div className="loading-spinner" /></td></tr>)
                : budgets.length === 0 ? (
                  <tr><td colSpan={9}>
                    <div className="empty-state">
                      <div className="empty-state-icon">💰</div>
                      <p>No budgets yet. Assign a budget to an event.</p>
                      <button className="btn btn-primary" onClick={openAdd}>+ Add Budget</button>
                    </div>
                  </td></tr>
                ) : budgets.map((b, i) => {
                  const total = b.allocatedBudget + b.sponsorAmount;
                  const spent = b.event?.expenses?.reduce((s, x) => s + x.amount, 0) ?? 0;
                  const available = total - spent;
                  const util = total > 0 ? (spent / total) * 100 : 0;
                  const exceeded = available < 0;
                  return (
                    <tr key={b.id}>
                      <td className="text-muted">{i + 1}</td>
                      <td className="td-primary">{b.event?.name}</td>
                      <td>₹{b.allocatedBudget.toLocaleString("en-IN")}</td>
                      <td><span className="badge badge-green">₹{b.sponsorAmount.toLocaleString("en-IN")}</span></td>
                      <td><strong>₹{total.toLocaleString("en-IN")}</strong></td>
                      <td>₹{spent.toLocaleString("en-IN")}</td>
                      <td><span className={exceeded ? "text-danger font-bold" : "text-success"}>₹{available.toLocaleString("en-IN")}{exceeded && " ⚠"}</span></td>
                      <td>
                        <div>
                          <div className="flex justify-between" style={{ fontSize: "11px", marginBottom: "3px" }}>
                            <span className={exceeded ? "text-danger" : ""}>{util.toFixed(1)}%</span>
                          </div>
                          <div className="progress-bar">
                            <div className={`progress-fill ${exceeded ? "red" : util > 80 ? "orange" : "green"}`} style={{ width: `${Math.min(util, 100)}%` }} />
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button className="btn btn-icon" onClick={() => openEdit(b)}>✏️</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(b.id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? "Edit Budget" : "Add Budget"}</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Event *</label>
                  <select required className="form-control" value={form.eventId} onChange={(e) => setForm({ ...form, eventId: Number(e.target.value) })}>
                    <option value={0} disabled>Select event...</option>
                    {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
                  </select>
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Allocated Budget (₹) *</label>
                    <input required type="number" min={0} className="form-control" value={form.allocatedBudget} onChange={(e) => setForm({ ...form, allocatedBudget: Number(e.target.value) })} placeholder="e.g. 50000" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sponsor Amount (₹)</label>
                    <input type="number" min={0} className="form-control" value={form.sponsorAmount} onChange={(e) => setForm({ ...form, sponsorAmount: Number(e.target.value) })} placeholder="0" />
                  </div>
                  <div className="form-group" style={{ gridColumn: "span 2" }}>
                    <label className="form-label">Estimated Expense (₹)</label>
                    <input type="number" min={0} className="form-control" value={form.estimatedExpense} onChange={(e) => setForm({ ...form, estimatedExpense: Number(e.target.value) })} placeholder="Estimated total expense" />
                  </div>
                </div>
                {form.allocatedBudget > 0 && (
                  <div className="alert alert-info">
                    💡 Total Budget = ₹{(form.allocatedBudget + form.sponsorAmount).toLocaleString("en-IN")}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editing ? "Update" : "Create Budget"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
