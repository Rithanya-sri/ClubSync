"use client";
import { useEffect, useState } from "react";
import { toast } from "@/components/ToastProvider";

type Expense = {
  id: number;
  eventId: number;
  category: string;
  amount: number;
  description: string;
  date: string;
  event?: { name: string };
};
type Event = { id: number; name: string; budgets?: { allocatedBudget: number; sponsorAmount: number }[]; expenses?: { amount: number }[] };

const CATEGORIES = ["Food", "Decoration", "Printing", "Certificates", "Prizes", "Transportation", "Sound System", "Others"];
const CATEGORY_EMOJI: Record<string, string> = { Food: "🍔", Decoration: "🎨", Printing: "🖨️", Certificates: "📜", Prizes: "🏆", Transportation: "🚌", "Sound System": "🎤", Others: "📦" };
const EMPTY = { eventId: 0, category: "Food", amount: 0, description: "", date: new Date().toISOString().slice(0, 10) };

const catBadge = (c: string) => ({ Food: "badge-orange", Decoration: "badge-purple", Printing: "badge-blue", Certificates: "badge-green", Prizes: "badge-cyan", Transportation: "badge-gray", "Sound System": "badge-orange", Others: "badge-gray" }[c] ?? "badge-gray");

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterEvent, setFilterEvent] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = (eventId = "", category = "") => {
    const p = new URLSearchParams();
    if (eventId) p.set("eventId", eventId);
    if (category) p.set("category", category);
    fetch(`/api/expenses?${p}`).then((r) => r.json()).then(setExpenses).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    fetch("/api/events?status=").then((r) => r.json()).then(setEvents);
  }, []);

  useEffect(() => { const t = setTimeout(() => load(filterEvent, filterCategory), 300); return () => clearTimeout(t); }, [filterEvent, filterCategory]);

  function openAdd() { setForm({ ...EMPTY, eventId: events[0]?.id ?? 0 }); setEditing(null); setShowModal(true); }
  function openEdit(ex: Expense) {
    setForm({ eventId: ex.eventId, category: ex.category, amount: ex.amount, description: ex.description, date: ex.date.slice(0, 10) });
    setEditing(ex); setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const url = editing ? `/api/expenses/${editing.id}` : "/api/expenses";
    const res = await fetch(url, { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { toast(editing ? "Expense updated!" : "Expense logged!"); load(filterEvent, filterCategory); setShowModal(false); }
    else toast("Error saving expense", "error");
    setSaving(false);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this expense?")) return;
    const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Expense deleted"); load(filterEvent, filterCategory); }
    else toast("Error deleting", "error");
  }

  const totalExpenses = expenses.reduce((s, x) => s + x.amount, 0);

  return (
    <div>
      <div className="page-header">
        <h1>Expense Tracker</h1>
        <p>Log and categorize all event expenses</p>
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <select className="form-control" style={{ width: "180px" }} value={filterEvent} onChange={(e) => setFilterEvent(e.target.value)} id="expense-event-filter">
            <option value="">All Events</option>
            {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
          </select>
          <select className="form-control" style={{ width: "160px" }} value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} id="expense-category-filter">
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <div className="card" style={{ padding: "8px 14px", display: "flex", gap: "4px", alignItems: "center" }}>
            <span className="text-muted text-sm">Total:</span>
            <strong>₹{totalExpenses.toLocaleString("en-IN")}</strong>
          </div>
        </div>
        <button className="btn btn-primary" onClick={openAdd} id="add-expense-btn">+ Log Expense</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>#</th><th>Event</th><th>Category</th><th>Amount (₹)</th><th>Description</th><th>Date</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (<tr><td colSpan={7}><div className="loading-spinner" /></td></tr>)
                : expenses.length === 0 ? (
                  <tr><td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-state-icon">📋</div>
                      <p>No expenses logged yet.</p>
                      <button className="btn btn-primary" onClick={openAdd}>+ Log Expense</button>
                    </div>
                  </td></tr>
                ) : expenses.map((ex, i) => (
                  <tr key={ex.id}>
                    <td className="text-muted">{i + 1}</td>
                    <td className="td-primary">{ex.event?.name}</td>
                    <td><span className={`badge ${catBadge(ex.category)}`}>{CATEGORY_EMOJI[ex.category]} {ex.category}</span></td>
                    <td><strong>₹{ex.amount.toLocaleString("en-IN")}</strong></td>
                    <td className="text-muted" style={{ maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ex.description}</td>
                    <td>{new Date(ex.date).toLocaleDateString("en-IN")}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-icon" onClick={() => openEdit(ex)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(ex.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? "Edit Expense" : "Log Expense"}</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Event *</label>
                    <select required className="form-control" value={form.eventId} onChange={(e) => setForm({ ...form, eventId: Number(e.target.value) })}>
                      <option value={0} disabled>Select event...</option>
                      {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select required className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                      {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Amount (₹) *</label>
                    <input required type="number" min={1} className="form-control" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} placeholder="e.g. 5000" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date *</label>
                    <input required type="date" className="form-control" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Details about this expense..." />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editing ? "Update" : "Log Expense"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
