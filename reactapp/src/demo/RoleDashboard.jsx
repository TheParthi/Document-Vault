import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatBytes, getDashboardStats, getUserActivity } from "../utils/dashboardApi";
import { getMenuItems } from "../components/Sidebar";
import { useTranslation } from "../utils/translations";
import { ROLES } from "../utils/roles";

// One dashboard for every role. It only shows figures counted from what is stored.
function RoleDashboard() {
 const { t } = useTranslation();
 const [stats, setStats] = useState(null);
 const [activity, setActivity] = useState([]);
 const roleKey = JSON.parse(localStorage.getItem("user") || "{}").role || "USER";
 const role = ROLES[roleKey] || ROLES.USER;
 const links = getMenuItems(roleKey, t).filter((item) => item.path !== role.path);

 useEffect(() => {
  Promise.all([getDashboardStats(), getUserActivity()]).then(([s, a]) => {
   setStats(s);
   setActivity(a.recentActivities.slice(0, 6));
  });
 }, [roleKey]);

 if (!stats) return <p className="text-professional-muted">Loading...</p>;

 return (
  <div className="container-fluid px-0">
   <h1 className="h2 fw-bold mb-1"><i className={`fas ${role.icon} text-professional-accent me-3`} aria-hidden="true"></i>{role.name}</h1>
   <p className="text-professional-muted mb-4">{role.about}</p>

   <dl className="demo-stats professional-card p-3 mb-4">
    <div><dt>Documents</dt><dd>{stats.totalDocuments}</dd></div>
    <div><dt>Added today</dt><dd>{stats.documentsToday}</dd></div>
    <div><dt>Space used</dt><dd>{formatBytes(stats.totalStorage)}</dd></div>
    <div><dt>Demo users</dt><dd>{stats.totalUsers}</dd></div>
   </dl>

   <div className="d-flex flex-wrap gap-2 mb-4">
    {links.map((item) => (
     <Link key={item.path} to={item.path} className="btn btn-professional-secondary">
      <i className={`fas ${item.icon} me-2`} aria-hidden="true"></i>{item.label}
     </Link>
    ))}
   </div>

   <div className="row g-4">
    <section className="col-lg-6">
     <div className="professional-card p-4 h-100">
      <h2 className="h5 fw-bold mb-3">Newest documents</h2>
      {stats.recentDocuments.length === 0 && <p className="text-professional-muted mb-0">The vault is empty.</p>}
      <ul className="demo-list">
       {stats.recentDocuments.map((d) => (
        <li key={d.id}><strong>{d.title}</strong><span className="text-professional-muted">{d.description}, {formatBytes(d.fileSize)}</span></li>
       ))}
      </ul>
     </div>
    </section>
    <section className="col-lg-6">
     <div className="professional-card p-4 h-100">
      <h2 className="h5 fw-bold mb-3">Recent activity</h2>
      {activity.length === 0 && <p className="text-professional-muted mb-0">Nothing yet. Uploads, downloads and deletes will be listed here.</p>}
      <ul className="demo-list">
       {activity.map((a) => (
        <li key={a.id}><strong>{a.action}: {a.target}</strong><span className="text-professional-muted">{a.user}, {new Date(a.timestamp).toLocaleString()}</span></li>
       ))}
      </ul>
     </div>
    </section>
   </div>
  </div>
 );
}

export default RoleDashboard;
