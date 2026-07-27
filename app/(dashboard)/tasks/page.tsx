"use client";
import { useEffect, useState } from "react";
import { toast } from "@/components/ToastProvider";

type Task = {
  id: number;
  name: string;
  eventId: number;
  assignedTo: string;
  deadline: string;
  status: string;
  event?: { name: string };
};
type Event = { id: number; name: string };

const EMPTY = { name: "", eventId: 0, assignedTo: "", deadline: new Date().toISOString().slice(0, 10), status: "Pending" };

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterEvent, setFilterEvent] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = (status = "", eventId = "") => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (eventId) p.set("eventId", eventId);
    fetch(`/api/tasks?${p}`).then((r) => r.json()).then(setTasks).finally(() => setLoading(false));
  };

  useEffect(() => { load(); fetch("/api/events").then((r) => r.json()).then(setEvents); }, []);
  useEffect(() => { const t = setTimeout(() => load(filterStatus, filterEvent), 200); return () => clearTimeout(t); }, [filterStatus, filterEvent]);

  function openAdd() { setForm({ ...EMPTY, eventId: events[0]?.id ?? 0 }); setEditing(null); setShowModal(true); }
  function openEdit(t: Task) {
    setForm({ name: t.name, eventId: t.eventId, assignedTo: t.assignedTo, deadline: t.deadline.slice(0, 10), status: t.status });
    setEditing(t); setShowModal(true);
  }

  async function toggleStatus(task: Task) {
    const newStatus = task.status === "Pending" ? "Completed" : "Pending";
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...task, status: newStatus }),
    });
    if (res.ok) { toast(`Task marked ${newStatus}!`); load(filterStatus, filterEvent); }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const url = editing ? `/api/tasks/${editing.id}` : "/api/tasks";
    const res = await fetch(url, { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { toast(editing ? "Task updated!" : "Task added!"); load(filterStatus, filterEvent); setShowModal(false); }
    else toast("Error saving task", "error");
    setSaving(false);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this task?")) return;
    const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Task deleted"); load(filterStatus, filterEvent); }
    else toast("Error deleting", "error");
  }

  const completed = tasks.filter((t) => t.status === "Completed").length;
  const pending = tasks.filter((t) => t.status === "Pending").length;

  const isOverdue = (deadline: string, status: string) => status === "Pending" && new Date(deadline) < new Date();

  return (
    <div>
      <div className="page-header">
        <h1>Task Checklist</h1>
        <p>Track event preparation tasks and assignments</p>
      </div>

      {/* Summary */}
      <div className="stat-grid" style={{ marginBottom: "16px" }}>
        <div className="stat-card">
          <div className="stat-icon green" style={{ fontSize: "22px" }}>✅</div>
          <div className="stat-info"><div className="stat-label">Completed</div><div className="stat-value">{completed}</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange" style={{ fontSize: "22px" }}>⏳</div>
          <div className="stat-info"><div className="stat-label">Pending</div><div className="stat-value">{pending}</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red" style={{ fontSize: "22px" }}>🔴</div>
          <div className="stat-info"><div className="stat-label">Overdue</div><div className="stat-value">{tasks.filter((t) => isOverdue(t.deadline, t.status)).length}</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue" style={{ fontSize: "22px" }}>📊</div>
          <div className="stat-info">
            <div className="stat-label">Completion Rate</div>
            <div className="stat-value">{tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0}%</div>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <select className="form-control" style={{ width: "150px" }} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            <option>Pending</option>
            <option>Completed</option>
          </select>
          <select className="form-control" style={{ width: "180px" }} value={filterEvent} onChange={(e) => setFilterEvent(e.target.value)}>
            <option value="">All Events</option>
            {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
          </select>
        </div>
        <button className="btn btn-primary" onClick={openAdd} id="add-task-btn">+ Add Task</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Done</th><th>Task</th><th>Event</th><th>Assigned To</th><th>Deadline</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (<tr><td colSpan={7}><div className="loading-spinner" /></td></tr>)
                : tasks.length === 0 ? (
                  <tr><td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-state-icon">✅</div>
                      <p>No tasks yet. Add tasks for upcoming events!</p>
                      <button className="btn btn-primary" onClick={openAdd}>+ Add Task</button>
                    </div>
                  </td></tr>
                ) : tasks.map((task) => {
                  const overdue = isOverdue(task.deadline, task.status);
                  return (
                    <tr key={task.id} style={{ opacity: task.status === "Completed" ? 0.6 : 1 }}>
                      <td>
                        <input
                          type="checkbox"
                          checked={task.status === "Completed"}
                          onChange={() => toggleStatus(task)}
                          style={{ width: "18px", height: "18px", cursor: "pointer", accentColor: "var(--primary)" }}
                        />
                      </td>
                      <td className="td-primary" style={{ textDecoration: task.status === "Completed" ? "line-through" : "none" }}>{task.name}</td>
                      <td><span className="badge badge-blue">{task.event?.name}</span></td>
                      <td>{task.assignedTo}</td>
                      <td>
                        <span style={{ color: overdue ? "var(--danger)" : "inherit", fontWeight: overdue ? 600 : 400 }}>
                          {overdue && "⚠ "}
                          {new Date(task.deadline).toLocaleDateString("en-IN")}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${task.status === "Completed" ? "badge-green" : overdue ? "badge-red" : "badge-orange"}`}>
                          {task.status === "Completed" ? "✅ Done" : overdue ? "🔴 Overdue" : "⏳ Pending"}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button className="btn btn-icon" onClick={() => openEdit(task)}>✏️</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(task.id)}>🗑️</button>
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
              <h2>{editing ? "Edit Task" : "Add Task"}</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Task Name *</label>
                  <input required className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Book auditorium" />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Event *</label>
                    <select required className="form-control" value={form.eventId} onChange={(e) => setForm({ ...form, eventId: Number(e.target.value) })}>
                      <option value={0} disabled>Select event...</option>
                      {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                      <option>Pending</option>
                      <option>Completed</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assigned To *</label>
                    <input required className="form-control" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} placeholder="Person responsible" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Deadline *</label>
                    <input required type="date" className="form-control" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editing ? "Update Task" : "Add Task"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
