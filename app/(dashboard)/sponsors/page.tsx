"use client";
import { useEffect, useState } from "react";
import { toast } from "@/components/ToastProvider";

type Sponsor = {
  id: number;
  companyName: string;
  contactPerson: string;
  contributionAmount: number;
  eventId: number;
  phone: string;
  email: string;
  event?: { name: string };
};
type Event = { id: number; name: string };

const EMPTY = { companyName: "", contactPerson: "", contributionAmount: 0, eventId: 0, phone: "", email: "" };

export default function SponsorsPage() {
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Sponsor | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = (q = "") => {
    fetch(`/api/sponsors?q=${encodeURIComponent(q)}`).then((r) => r.json()).then(setSponsors).finally(() => setLoading(false));
  };

  useEffect(() => { load(); fetch("/api/events").then((r) => r.json()).then(setEvents); }, []);
  useEffect(() => { const t = setTimeout(() => load(search), 300); return () => clearTimeout(t); }, [search]);

  function openAdd() { setForm({ ...EMPTY, eventId: events[0]?.id ?? 0 }); setEditing(null); setShowModal(true); }
  function openEdit(s: Sponsor) {
    setForm({ companyName: s.companyName, contactPerson: s.contactPerson, contributionAmount: s.contributionAmount, eventId: s.eventId, phone: s.phone, email: s.email });
    setEditing(s); setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const url = editing ? `/api/sponsors/${editing.id}` : "/api/sponsors";
    const res = await fetch(url, { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { toast(editing ? "Sponsor updated!" : "Sponsor added!"); load(search); setShowModal(false); }
    else toast("Error saving sponsor", "error");
    setSaving(false);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this sponsor?")) return;
    const res = await fetch(`/api/sponsors/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Sponsor deleted"); load(search); }
    else toast("Error deleting", "error");
  }

  const totalContribution = sponsors.reduce((s, sp) => s + sp.contributionAmount, 0);

  return (
    <div>
      <div className="page-header">
        <h1>Sponsors</h1>
        <p>Manage event sponsors and contributions</p>
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-bar-wrapper">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input className="search-bar" placeholder="Search sponsors..." value={search} onChange={(e) => setSearch(e.target.value)} id="sponsor-search" />
          </div>
          <div className="card" style={{ padding: "8px 14px", display: "flex", gap: "4px", alignItems: "center" }}>
            <span className="text-muted text-sm">Total Contributions:</span>
            <strong className="text-success">₹{totalContribution.toLocaleString("en-IN")}</strong>
          </div>
        </div>
        <button className="btn btn-primary" onClick={openAdd} id="add-sponsor-btn">+ Add Sponsor</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>#</th><th>Company</th><th>Contact Person</th><th>Contribution (₹)</th><th>Sponsored Event</th><th>Phone</th><th>Email</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (<tr><td colSpan={8}><div className="loading-spinner" /></td></tr>)
                : sponsors.length === 0 ? (
                  <tr><td colSpan={8}>
                    <div className="empty-state">
                      <div className="empty-state-icon">🤝</div>
                      <p>No sponsors yet. Add your first sponsor!</p>
                      <button className="btn btn-primary" onClick={openAdd}>+ Add Sponsor</button>
                    </div>
                  </td></tr>
                ) : sponsors.map((s, i) => (
                  <tr key={s.id}>
                    <td className="text-muted">{i + 1}</td>
                    <td className="td-primary">🤝 {s.companyName}</td>
                    <td>{s.contactPerson}</td>
                    <td><strong className="text-success">₹{s.contributionAmount.toLocaleString("en-IN")}</strong></td>
                    <td><span className="badge badge-blue">{s.event?.name}</span></td>
                    <td className="text-muted">{s.phone}</td>
                    <td className="text-muted">{s.email}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-icon" onClick={() => openEdit(s)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>🗑️</button>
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
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? "Edit Sponsor" : "Add Sponsor"}</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Company Name *</label>
                    <input required className="form-control" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} placeholder="e.g. TechCorp Pvt Ltd" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Contact Person *</label>
                    <input required className="form-control" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} placeholder="Representative name" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Contribution Amount (₹) *</label>
                    <input required type="number" min={1} className="form-control" value={form.contributionAmount} onChange={(e) => setForm({ ...form, contributionAmount: Number(e.target.value) })} placeholder="e.g. 25000" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sponsored Event *</label>
                    <select required className="form-control" value={form.eventId} onChange={(e) => setForm({ ...form, eventId: Number(e.target.value) })}>
                      <option value={0} disabled>Select event...</option>
                      {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone *</label>
                    <input required className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Contact number" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input required type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="contact@company.com" />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editing ? "Update" : "Add Sponsor"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
