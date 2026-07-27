"use client";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import ToastProvider from "./ToastProvider";

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Topbar />
        <main className="page-body">{children}</main>
      </div>
      <ToastProvider />
    </div>
  );
}
