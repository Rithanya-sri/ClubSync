"use client";
import { useEffect, useState } from "react";
import { toast } from "@/components/ToastProvider";

type Member = {
  id: number;
  name: string;
  registerNumber: string;
  department: string;
  year: number;
  role: string;
  phone: string;
  email: string;
  clubId: number;
  club?: { name: string };
};

type Club = { id: number; name: string };

const EMPTY = { name: "", registerNumber: "", department: "", year: 1, role: "Member", phone: "", email: "", clubId: 0 };
const ROLES = ["President", "Vice President", "Secretary", "Treasurer", "Member", "Volunteer", "Event Coordinator"];
const YEARS = [1, 2, 3, 4];

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterClub, setFilterClub] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = (q = "", clubId = "") => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (clubId) params.set("clubId", clubId);
    fetch(`/api/members?${params}`)
      .then((r) => r.json()).then(setMembers).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    fetch("/api/clubs").then((r) => r.json()).then(setClubs);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search, filterClub), 300);
    return () => clearTimeout(t);
  }, [search, filterClub]);

  function openAdd() { setForm({ ...EMPTY, clubId: clubs[0]?.id ?? 0 }); setEditing(null); setShowModal(true); }
  function openEdit(m: Member) {
    setForm({ name: m.name, registerNumber: m.registerNumber, department: m.department, year: m.year, role: m.role, phone: m.phone, email: m.email, clubId: m.clubId });
    setEditing(m); setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const url = editing ? `/api/members/${editing.id}` : "/api/members";
    const method = editing ? "PUT" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { toast(editing ? "Member updated!" : "Member added!"); load(search, filterClub); setShowModal(false); }
    else toast("Error saving member", "error");
    setSaving(false);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this member?")) return;
    const res = await fetch(`/api/members/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Member deleted"); load(search, filterClub); }
    else toast("Error deleting", "error");
  }

  const yearBadge = (y: number) => ({ 1: "badge-green", 2: "badge-blue", 3: "badge-purple", 4: "badge-orange" }[y] ?? "badge-gray");

  return (
    <div>
      <div className="page-header">
        <h1>Members</h1>
        <p>Manage and assign members to clubs</p>
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-bar-wrapper">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input className="search-bar" placeholder="Search members..." value={search} onChange={(e) => setSearch(e.target.value)} id="member-search" />
          </div>
          <select className="form-control" style={{ width: "160px" }} value={filterClub} onChange={(e) => setFilterClub(e.target.value)} id="member-club-filter">
            <option value="">All Clubs</option>
            {clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <button className="btn btn-primary" onClick={openAdd} id="add-member-btn">+ Add Member</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Reg. No.</th>
                <th>Department</th>
                <th>Year</th>
                <th>Role</th>
                <th>Club</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9}><div className="loading-spinner" /></td></tr>
              ) : members.length === 0 ? (
                <tr><td colSpan={9}>
                  <div className="empty-state">
                    <div className="empty-state-icon">👥</div>
                    <p>No members found. Add your first member!</p>
                    <button className="btn btn-primary" onClick={openAdd}>+ Add Member</button>
                  </div>
                </td></tr>
              ) : members.map((m, i) => (
                <tr key={m.id}>
                  <td className="text-muted">{i + 1}</td>
                  <td className="td-primary">{m.name}</td>
                  <td><code style={{ fontSize: "12px", background: "var(--surface-2)", padding: "2px 6px", borderRadius: "4px" }}>{m.registerNumber}</code></td>
                  <td>{m.department}</td>
                  <td><span className={`badge ${yearBadge(m.year)}`}>Year {m.year}</span></td>
                  <td><span className="badge badge-purple">{m.role}</span></td>
                  <td><span className="badge badge-blue">{m.club?.name}</span></td>
                  <td className="text-muted">{m.phone}</td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-icon" onClick={() => openEdit(m)}>✏️</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(m.id)}>🗑️</button>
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
              <h2>{editing ? "Edit Member" : "Add Member"}</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input required className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Student name" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Register Number *</label>
                    <input required className="form-control" value={form.registerNumber} onChange={(e) => setForm({ ...form, registerNumber: e.target.value })} placeholder="e.g. 21CS001" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department *</label>
                    <input required className="form-control" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="e.g. CSE" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Year *</label>
                    <select required className="form-control" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}>
                      {YEARS.map((y) => <option key={y} value={y}>Year {y}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role *</label>
                    <select required className="form-control" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                      {ROLES.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Club *</label>
                    <select required className="form-control" value={form.clubId} onChange={(e) => setForm({ ...form, clubId: Number(e.target.value) })}>
                      <option value={0} disabled>Select a club...</option>
                      {clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone *</label>
                    <input required className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="9876543210" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input required type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="student@college.edu" />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editing ? "Update" : "Add Member"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
