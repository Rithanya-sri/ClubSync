"use client";
import { useEffect, useState } from "react";
import { toast } from "@/components/ToastProvider";

type Feedback = {
  id: number;
  eventId: number;
  rating: number;
  comments: string;
  createdAt: string;
  event?: { name: string };
};
type Event = { id: number; name: string };

const EMPTY = { eventId: 0, rating: 5, comments: "" };

function Stars({ rating, interactive = false, onChange }: { rating: number; interactive?: boolean; onChange?: (r: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="stars" style={{ cursor: interactive ? "pointer" : "default" }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <span
          key={s}
          className={s <= (interactive ? hover || rating : rating) ? "star" : "star-empty"}
          style={{ fontSize: interactive ? "24px" : "16px" }}
          onClick={() => interactive && onChange?.(s)}
          onMouseEnter={() => interactive && setHover(s)}
          onMouseLeave={() => interactive && setHover(0)}
        >★</span>
      ))}
    </div>
  );
}

export default function FeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterEvent, setFilterEvent] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = (eventId = "") => {
    const p = new URLSearchParams();
    if (eventId) p.set("eventId", eventId);
    fetch(`/api/feedback?${p}`).then((r) => r.json()).then(setFeedbacks).finally(() => setLoading(false));
  };

  useEffect(() => { load(); fetch("/api/events").then((r) => r.json()).then(setEvents); }, []);
  useEffect(() => { const t = setTimeout(() => load(filterEvent), 200); return () => clearTimeout(t); }, [filterEvent]);

  function openAdd() { setForm({ ...EMPTY, eventId: events[0]?.id ?? 0 }); setShowModal(true); }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const res = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { toast("Feedback submitted! Thank you ⭐"); load(filterEvent); setShowModal(false); }
    else toast("Error submitting feedback", "error");
    setSaving(false);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this feedback?")) return;
    const res = await fetch(`/api/feedback/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Feedback deleted"); load(filterEvent); }
    else toast("Error deleting", "error");
  }

  const avgRating = feedbacks.length > 0
    ? (feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(1)
    : "N/A";

  const ratingCounts = [5, 4, 3, 2, 1].map((r) => ({
    rating: r,
    count: feedbacks.filter((f) => f.rating === r).length,
    pct: feedbacks.length > 0 ? (feedbacks.filter((f) => f.rating === r).length / feedbacks.length) * 100 : 0,
  }));

  return (
    <div>
      <div className="page-header">
        <h1>Feedback</h1>
        <p>View student feedback and ratings for events</p>
      </div>

      {/* Stats */}
      <div className="charts-grid" style={{ marginBottom: "16px" }}>
        <div className="card" style={{ padding: "24px" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "56px", fontWeight: 800, color: "var(--primary)", lineHeight: 1 }}>{avgRating}</div>
            <Stars rating={Math.round(Number(avgRating))} />
            <div style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "8px" }}>{feedbacks.length} total reviews</div>
          </div>
          <div style={{ marginTop: "20px" }}>
            {ratingCounts.map(({ rating, count, pct }) => (
              <div key={rating} className="flex items-center gap-2" style={{ marginBottom: "8px" }}>
                <span style={{ fontSize: "12px", width: "20px", textAlign: "right" }}>{rating}★</span>
                <div className="progress-bar" style={{ flex: 1 }}>
                  <div className="progress-fill green" style={{ width: `${pct}%` }} />
                </div>
                <span style={{ fontSize: "12px", color: "var(--text-muted)", width: "24px" }}>{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: "24px" }}>
          <h3 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "16px" }}>📊 Rating Distribution</h3>
          <div className="stat-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
            <div style={{ textAlign: "center", padding: "12px", background: "rgba(16,185,129,0.08)", borderRadius: "8px" }}>
              <div style={{ fontSize: "24px", fontWeight: 700, color: "var(--success)" }}>{feedbacks.filter((f) => f.rating >= 4).length}</div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Positive (4-5★)</div>
            </div>
            <div style={{ textAlign: "center", padding: "12px", background: "rgba(245,158,11,0.08)", borderRadius: "8px" }}>
              <div style={{ fontSize: "24px", fontWeight: 700, color: "var(--warning)" }}>{feedbacks.filter((f) => f.rating === 3).length}</div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Neutral (3★)</div>
            </div>
            <div style={{ textAlign: "center", padding: "12px", background: "rgba(239,68,68,0.08)", borderRadius: "8px" }}>
              <div style={{ fontSize: "24px", fontWeight: 700, color: "var(--danger)" }}>{feedbacks.filter((f) => f.rating <= 2).length}</div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Negative (1-2★)</div>
            </div>
            <div style={{ textAlign: "center", padding: "12px", background: "rgba(99,102,241,0.08)", borderRadius: "8px" }}>
              <div style={{ fontSize: "24px", fontWeight: 700, color: "var(--primary)" }}>{feedbacks.length}</div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Total Reviews</div>
            </div>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <select className="form-control" style={{ width: "200px" }} value={filterEvent} onChange={(e) => setFilterEvent(e.target.value)} id="feedback-event-filter">
            <option value="">All Events</option>
            {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
          </select>
        </div>
        <button className="btn btn-primary" onClick={openAdd} id="submit-feedback-btn">⭐ Submit Feedback</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>#</th><th>Event</th><th>Rating</th><th>Comments</th><th>Date</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (<tr><td colSpan={6}><div className="loading-spinner" /></td></tr>)
                : feedbacks.length === 0 ? (
                  <tr><td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state-icon">⭐</div>
                      <p>No feedback yet. Submit the first review!</p>
                      <button className="btn btn-primary" onClick={openAdd}>⭐ Submit Feedback</button>
                    </div>
                  </td></tr>
                ) : feedbacks.map((fb, i) => (
                  <tr key={fb.id}>
                    <td className="text-muted">{i + 1}</td>
                    <td className="td-primary">{fb.event?.name}</td>
                    <td><Stars rating={fb.rating} /></td>
                    <td style={{ maxWidth: "260px", color: "var(--text-2)" }}>{fb.comments}</td>
                    <td className="text-muted">{new Date(fb.createdAt).toLocaleDateString("en-IN")}</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(fb.id)}>🗑️</button>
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
              <h2>⭐ Submit Feedback</h2>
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
                <div className="form-group">
                  <label className="form-label">Rating *</label>
                  <Stars rating={form.rating} interactive onChange={(r) => setForm({ ...form, rating: r })} />
                  <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "6px" }}>
                    {["", "Very Poor", "Poor", "Average", "Good", "Excellent"][form.rating]} ({form.rating}/5)
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Comments *</label>
                  <textarea required className="form-control" rows={4} value={form.comments} onChange={(e) => setForm({ ...form, comments: e.target.value })} placeholder="Share your thoughts about this event..." />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Submitting..." : "Submit Feedback"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
