import React, { useState } from "react";
import { Link } from "react-router-dom";
import { formatBytes } from "../utils/dashboardApi";
import { getMenuItems } from "../components/Sidebar";
import { useTranslation } from "../utils/translations";
import { ROLES } from "../utils/roles";
import * as vault from "./vault";
import DocumentDialog from "./DocumentDialog";
import { Button, Muted, Panel, useVault } from "./bits";
import { Audits, Checks, Health, Inbox, Reminders, Requests, Security, Spaces, Standards } from "./RoleTools";

// What each role gets on its own page, besides the counts, documents and activity.
const TOOLS = {
 ADMIN: [Inbox, Checks],
 USER: [Requests],
 SYSTEM_ADMINISTRATOR: [Health, Inbox, Checks],
 VAULT_OWNER: [Checks, Inbox],
 SECURITY_MANAGER: [Security, Checks],
 COMPLIANCE_OFFICER: [Standards, Reminders, Audits],
 COLLABORATOR: [Requests],
 VIEWER: [Requests],
 EXTERNAL_AUDITOR: [Audits, Checks],
 GUEST_USER: [Requests],
};

function RoleDashboard() {
 const { t } = useTranslation();
 const [opened, setOpened] = useState(null);
 const roleKey = JSON.parse(localStorage.getItem("user") || "{}").role || "USER";
 const role = ROLES[roleKey] || ROLES.USER;
 const links = getMenuItems(roleKey, t).filter((item) => item.path !== role.path);
 const { data, note } = useVault(async () => ({ stats: await vault.getStats(), activity: await vault.listActivity(), reminders: await vault.listReminders() }));

 if (!data) return note ? <p role="alert" className="demo-note bad">{note.text}</p> : <p className="text-professional-muted">Loading...</p>;
 const { stats, activity, reminders } = data;
 const due = reminders.filter((r) => r.late);

 return (
  <div className="container-fluid px-0">
   <h1 className="h2 fw-bold mb-1"><i className={`fas ${role.icon} text-professional-accent me-3`} aria-hidden="true"></i>{role.name}</h1>
   <p className="text-professional-muted mb-4">{role.about}</p>
   {due.length > 0 && <p className="demo-note" role="status"><i className="fas fa-bell me-2" aria-hidden="true"></i>Due now: {due.map((r) => r.title).join(", ")}</p>}

   <dl className="demo-stats professional-card p-3 mb-4">
    <div><dt>Documents</dt><dd>{stats.totalDocuments}</dd></div>
    <div><dt>Added this week</dt><dd>{stats.documentsThisWeek}</dd></div>
    <div><dt>Space used</dt><dd>{formatBytes(stats.totalStorage)}</dd></div>
    <div><dt>Accounts here</dt><dd>{stats.totalUsers}</dd></div>
   </dl>

   <div className="d-flex flex-wrap gap-2 mb-4">
    {links.map((item) => (
     <Link key={item.path} to={item.path} className="btn btn-professional-secondary">
      <i className={`fas ${item.icon} me-2`} aria-hidden="true"></i>{item.label}
     </Link>
    ))}
   </div>

   <div className="row g-4">
    <Spaces role={roleKey} onOpen={setOpened} />
    {(TOOLS[roleKey] || []).map((Tool, i) => <Tool key={i} role={roleKey} />)}
    <Panel title="Newest documents">
     {stats.recentDocuments.length === 0 && <Muted>No documents yet.</Muted>}
     <ul className="demo-list">
      {stats.recentDocuments.map((d) => (
       <li key={d.id} className="demo-item"><span><strong>{d.title}</strong><small>{d.description}, {formatBytes(d.fileSize)}</small></span><Button onClick={() => setOpened(d.id)} aria-label={`Open ${d.title}`}>Open</Button></li>
      ))}
     </ul>
    </Panel>
    <Panel title="Recent activity">
     {activity.length === 0 && <Muted>Nothing yet.</Muted>}
     <ul className="demo-list">
      {activity.slice(0, 6).map((a) => <li key={a.id}><strong>{a.action}: {a.target}</strong><small>{a.user}, {new Date(a.timestamp).toLocaleString()}</small></li>)}
     </ul>
    </Panel>
   </div>
   {opened && <DocumentDialog id={opened} onClose={() => setOpened(null)} />}
  </div>
 );
}

export default RoleDashboard;
