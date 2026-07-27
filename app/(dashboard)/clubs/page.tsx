"use client";
import { useEffect, useState } from "react";
import { toast } from "@/components/ToastProvider";

type Club = {
  id: number;
  name: string;
  department: string;
  description: string;
  facultyCoordinator: string;
  president: string;
  secretary: string;
  treasurer: string;
  contactEmail: string;
  _count?: { members: number; events: number };
};

const EMPTY: Omit<Club, "id" | "_count"> = {
  name: "", department: "", description: "", facultyCoordinator: "",
  president: "", secretary: "", treasurer: "", contactEmail: "",
};

export default function ClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState<Club | null>(null);
  const [editing, setEditing] = useState<Club | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = (q = "") => {
    fetch(`/api/clubs?q=${encodeURIComponent(q)}`)
      .then((r) => r.json()).then(setClubs).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { const t = setTimeout(() => load(search), 300); return () => clearTimeout(t); }, [search]);

  function openAdd() { setForm(EMPTY); setEditing(null); setShowModal(true); }
  function openEdit(c: Club) {
    setForm({ name: c.name, department: c.department, description: c.description, facultyCoordinator: c.facultyCoordinator, president: c.president, secretary: c.secretary, treasurer: c.treasurer, contactEmail: c.contactEmail });
    setEditing(c); setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const url = editing ? `/api/clubs/${editing.id}` : "/api/clubs";
    const method = editing ? "PUT" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { toast(editing ? "Club updated!" : "Club added!"); load(search); setShowModal(false); }
    else toast("Error saving club", "error");
    setSaving(false);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this club? This will also delete all related data.")) return;
    const res = await fetch(`/api/clubs/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Club deleted"); load(search); }
    else toast("Error deleting club", "error");
  }

  return (
    <div>
      <div className="page-header">
        <h1>Club Management</h1>
        <p>Manage all college clubs and their details</p>
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-bar-wrapper">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input className="search-bar" placeholder="Search clubs..." value={search} onChange={(e) => setSearch(e.target.value)} id="club-search" />
          </div>
        </div>
        <button className="btn btn-primary" onClick={openAdd} id="add-club-btn">+ Add Club</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Club Name</th>
                <th>Department</th>
                <th>President</th>
                <th>Faculty Coordinator</th>
                <th>Members</th>
                <th>Events</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8}><div className="loading-spinner" /></td></tr>
              ) : clubs.length === 0 ? (
                <tr><td colSpan={8}>
                  <div className="empty-state">
                    <div className="empty-state-icon">🏛️</div>
                    <p>No clubs found. Add your first club!</p>
                    <button className="btn btn-primary" onClick={openAdd}>+ Add Club</button>
                  </div>
                </td></tr>
              ) : clubs.map((club, i) => (
                <tr key={club.id}>
                  <td className="text-muted">{i + 1}</td>
                  <td className="td-primary">{club.name}</td>
                  <td><span className="badge badge-blue">{club.department}</span></td>
                  <td>{club.president}</td>
                  <td>{club.facultyCoordinator}</td>
                  <td><span className="badge badge-purple">{club._count?.members ?? 0}</span></td>
                  <td><span className="badge badge-cyan">{club._count?.events ?? 0}</span></td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-icon" title="View" onClick={() => setShowDetail(club)}>👁️</button>
                      <button className="btn btn-icon" title="Edit" onClick={() => openEdit(club)}>✏️</button>
                      <button className="btn btn-danger btn-sm" title="Delete" onClick={() => handleDelete(club.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? "Edit Club" : "Add Club"}</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Club Name *</label>
                    <input required className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. IEEE Club" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department *</label>
                    <input required className="form-control" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="e.g. Computer Science" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">President *</label>
                    <input required className="form-control" value={form.president} onChange={(e) => setForm({ ...form, president: e.target.value })} placeholder="President name" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Faculty Coordinator *</label>
                    <input required className="form-control" value={form.facultyCoordinator} onChange={(e) => setForm({ ...form, facultyCoordinator: e.target.value })} placeholder="Dr. / Prof." />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Secretary</label>
                    <input className="form-control" value={form.secretary} onChange={(e) => setForm({ ...form, secretary: e.target.value })} placeholder="Secretary name" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Treasurer</label>
                    <input className="form-control" value={form.treasurer} onChange={(e) => setForm({ ...form, treasurer: e.target.value })} placeholder="Treasurer name" />
                  </div>
                  <div className="form-group" style={{ gridColumn: "span 2" }}>
                    <label className="form-label">Contact Email *</label>
                    <input required type="email" className="form-control" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} placeholder="club@college.edu" />
                  </div>
                  <div className="form-group" style={{ gridColumn: "span 2" }}>
                    <label className="form-label">Description</label>
                    <textarea className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief club description..." />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editing ? "Update Club" : "Add Club"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetail && (
        <div className="modal-overlay" onClick={() => setShowDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🏛️ {showDetail.name}</h2>
              <button className="btn-icon" onClick={() => setShowDetail(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-field"><label>Department</label><span>{showDetail.department}</span></div>
                <div className="detail-field"><label>Email</label><span>{showDetail.contactEmail}</span></div>
                <div className="detail-field"><label>President</label><span>{showDetail.president}</span></div>
                <div className="detail-field"><label>Secretary</label><span>{showDetail.secretary || "—"}</span></div>
                <div className="detail-field"><label>Treasurer</label><span>{showDetail.treasurer || "—"}</span></div>
                <div className="detail-field"><label>Faculty Coordinator</label><span>{showDetail.facultyCoordinator}</span></div>
              </div>
              {showDetail.description && (
                <div style={{ marginTop: "16px" }}>
                  <div className="detail-field"><label>Description</label><span style={{ fontWeight: 400 }}>{showDetail.description}</span></div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
