"use client";
import { useEffect, useState } from "react";
import { toast } from "@/components/ToastProvider";

type Event = {
  id: number;
  name: string;
  clubId: number;
  eventDate: string;
  venue: string;
  expectedParticipants: number;
  status: string;
  club?: { name: string };
  budgets?: { allocatedBudget: number }[];
  expenses?: { amount: number }[];
};
type Club = { id: number; name: string };

const STATUSES = ["Upcoming", "Ongoing", "Completed"];
const EMPTY = { name: "", clubId: 0, eventDate: "", venue: "", expectedParticipants: 50, status: "Upcoming" };

function statusBadge(s: string) {
  if (s === "Upcoming") return "badge-blue";
  if (s === "Ongoing") return "badge-orange";
  return "badge-green";
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"table" | "cards">("cards");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterClub, setFilterClub] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Event | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = (q = "", status = "", clubId = "") => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (status) p.set("status", status);
    if (clubId) p.set("clubId", clubId);
    fetch(`/api/events?${p}`).then((r) => r.json()).then(setEvents).finally(() => setLoading(false));
  };

  useEffect(() => { load(); fetch("/api/clubs").then((r) => r.json()).then(setClubs); }, []);
  useEffect(() => { const t = setTimeout(() => load(search, filterStatus, filterClub), 300); return () => clearTimeout(t); }, [search, filterStatus, filterClub]);

  function openAdd() { setForm({ ...EMPTY, clubId: clubs[0]?.id ?? 0, eventDate: new Date().toISOString().slice(0, 16) }); setEditing(null); setShowModal(true); }
  function openEdit(ev: Event) {
    setForm({ name: ev.name, clubId: ev.clubId, eventDate: ev.eventDate.slice(0, 16), venue: ev.venue, expectedParticipants: ev.expectedParticipants, status: ev.status });
    setEditing(ev); setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const url = editing ? `/api/events/${editing.id}` : "/api/events";
    const res = await fetch(url, { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { toast(editing ? "Event updated!" : "Event added!"); load(search, filterStatus, filterClub); setShowModal(false); }
    else toast("Error saving event", "error");
    setSaving(false);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this event and all related data?")) return;
    const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Event deleted"); load(search, filterStatus, filterClub); }
    else toast("Error deleting event", "error");
  }

  return (
    <div>
      <div className="page-header">
        <h1>Event Management</h1>
        <p>Manage all club events and activities</p>
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-bar-wrapper">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input className="search-bar" placeholder="Search events..." value={search} onChange={(e) => setSearch(e.target.value)} id="event-search" />
          </div>
          <select className="form-control" style={{ width: "140px" }} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="form-control" style={{ width: "150px" }} value={filterClub} onChange={(e) => setFilterClub(e.target.value)}>
            <option value="">All Clubs</option>
            {clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <div className="flex gap-2">
            <button className={`btn btn-sm ${view === "cards" ? "btn-primary" : "btn-secondary"}`} onClick={() => setView("cards")}>🃏 Cards</button>
            <button className={`btn btn-sm ${view === "table" ? "btn-primary" : "btn-secondary"}`} onClick={() => setView("table")}>📋 Table</button>
          </div>
        </div>
        <button className="btn btn-primary" onClick={openAdd} id="add-event-btn">+ Add Event</button>
      </div>

      {loading ? <div className="loading-spinner" /> : events.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🎉</div>
          <p>No events found. Create your first event!</p>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Event</button>
        </div>
      ) : view === "cards" ? (
        <div className="event-cards-grid">
          {events.map((ev) => {
            const budget = ev.budgets?.[0]?.allocatedBudget ?? 0;
            const spent = ev.expenses?.reduce((s, x) => s + x.amount, 0) ?? 0;
            const util = budget > 0 ? (spent / budget) * 100 : 0;
            return (
              <div className="event-card" key={ev.id}>
                <div className="event-card-header">
                  <div className="flex justify-between items-center">
                    <h3>{ev.name}</h3>
                    <span className={`badge ${statusBadge(ev.status)}`} style={{ background: "rgba(255,255,255,0.2)", color: "#fff" }}>{ev.status}</span>
                  </div>
                  <div style={{ marginTop: "4px", fontSize: "12px", opacity: 0.8 }}>{ev.club?.name}</div>
                </div>
                <div className="event-card-body">
                  <div className="event-card-meta">📅 {new Date(ev.eventDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
                  <div className="event-card-meta">📍 {ev.venue}</div>
                  <div className="event-card-meta">👥 {ev.expectedParticipants} expected participants</div>
                  {budget > 0 && (
                    <div style={{ marginTop: "10px" }}>
                      <div className="flex justify-between" style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "4px" }}>
                        <span>Budget Used</span><span>{util.toFixed(0)}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className={`progress-fill ${util > 100 ? "red" : util > 80 ? "orange" : "green"}`} style={{ width: `${Math.min(util, 100)}%` }} />
                      </div>
                    </div>
                  )}
                </div>
                <div className="event-card-actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => openEdit(ev)}>✏️ Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(ev.id)}>🗑️ Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>#</th><th>Event Name</th><th>Club</th><th>Date</th><th>Venue</th><th>Participants</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {events.map((ev, i) => (
                  <tr key={ev.id}>
                    <td className="text-muted">{i + 1}</td>
                    <td className="td-primary">{ev.name}</td>
                    <td><span className="badge badge-blue">{ev.club?.name}</span></td>
                    <td>{new Date(ev.eventDate).toLocaleDateString("en-IN")}</td>
                    <td>{ev.venue}</td>
                    <td>{ev.expectedParticipants}</td>
                    <td><span className={`badge ${statusBadge(ev.status)}`}>{ev.status}</span></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-icon" onClick={() => openEdit(ev)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(ev.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? "Edit Event" : "Add Event"}</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Event Name *</label>
                  <input required className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Tech Fest 2025" />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Club *</label>
                    <select required className="form-control" value={form.clubId} onChange={(e) => setForm({ ...form, clubId: Number(e.target.value) })}>
                      <option value={0} disabled>Select club...</option>
                      {clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status *</label>
                    <select required className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Event Date & Time *</label>
                    <input required type="datetime-local" className="form-control" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Expected Participants *</label>
                    <input required type="number" min={1} className="form-control" value={form.expectedParticipants} onChange={(e) => setForm({ ...form, expectedParticipants: Number(e.target.value) })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Venue *</label>
                  <input required className="form-control" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="e.g. Main Auditorium" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editing ? "Update" : "Add Event"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
