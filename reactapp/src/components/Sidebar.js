import React from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "../utils/translations";
import { ROLES } from "../utils/roles";

export const getMenuItems = (userRole, t) => {
  const baseItems = [
   { path: "/home", label: t("COMMAND CENTER"), icon: "fa-gauge" }
  ];
  
  switch(userRole) {
   case "SYSTEM_ADMINISTRATOR":
    return [
     { path: "/system-admin", label: t("SYSTEM ADMIN"), icon: "fa-gears" },
     { path: "/upload", label: t("DEPLOY FILES"), icon: "fa-cloud-arrow-up" },
     { path: "/documents", label: t("ARSENAL"), icon: "fa-folder-open" },
     { path: "/admin/documents", label: t("ADMIN PANEL"), icon: "fa-user-shield" }
    ];
   case "VAULT_OWNER":
    return [
     { path: "/vault-owner", label: t("VAULT CONTROL"), icon: "fa-key" },
     { path: "/upload", label: t("DEPLOY FILES"), icon: "fa-cloud-arrow-up" },
     { path: "/documents", label: t("ARSENAL"), icon: "fa-folder-open" },
     { path: "/admin/documents", label: t("MANAGE DOCS"), icon: "fa-folder-tree" }
    ];
   case "SECURITY_MANAGER":
    return [
     { path: "/security-manager", label: t("SECURITY HQ"), icon: "fa-folder-open" },
     { path: "/documents", label: t("SECURE DOCS"), icon: "fa-lock" },
     { path: "/analytics", label: t("THREAT INTEL"), icon: "fa-chart-column" }
    ];
   case "COMPLIANCE_OFFICER":
    return [
     { path: "/compliance", label: t("COMPLIANCE"), icon: "fa-scale-balanced" },
     { path: "/documents", label: t("AUDIT DOCS"), icon: "fa-clipboard-list" },
     { path: "/analytics", label: t("REPORTS"), icon: "fa-chart-line" }
    ];
   case "COLLABORATOR":
    return [
     { path: "/collaborator", label: t("COLLABORATION"), icon: "fa-users" },
     { path: "/upload", label: t("SHARE FILES"), icon: "fa-share-from-square" },
     { path: "/documents", label: t("SHARED DOCS"), icon: "fa-folder-open" }
    ];
   case "VIEWER":
   case "GUEST_USER":
    return [
     { path: ROLES[userRole].path, label: t("DOCUMENT VIEW"), icon: "fa-eye" },
     { path: "/download", label: t("DOWNLOAD"), icon: "fa-download" }
    ];
   case "DOCUMENT_ADMINISTRATOR":
    return [
     { path: "/doc-admin", label: t("ADMIN PANEL"), icon: "fa-user-shield" },
     { path: "/upload", label: t("DEPLOY FILES"), icon: "fa-cloud-arrow-up" },
     { path: "/documents", label: t("ARSENAL"), icon: "fa-folder-open" }
    ];
   case "BUSINESS_MANAGER":
    return [
     { path: "/business-manager", label: t("ANALYTICS"), icon: "fa-chart-column" },
     { path: "/documents", label: t("ARSENAL"), icon: "fa-folder-open" }
    ];
   case "EXTERNAL_AUDITOR":
    return [
     { path: "/auditor", label: t("AUDIT PANEL"), icon: "fa-magnifying-glass" },
     { path: "/documents", label: t("AUDIT DOCS"), icon: "fa-clipboard-list" }
    ];
   case "ADMIN":
    return [
     ...baseItems,
     { path: "/upload", label: t("DEPLOY FILES"), icon: "fa-cloud-arrow-up" },
     { path: "/documents", label: t("ARSENAL"), icon: "fa-folder-open" },
     { path: "/admin/documents", label: t("VAULT ADMIN"), icon: "fa-user-shield" },
     { path: "/delete", label: t("ELIMINATE"), icon: "fa-trash" }
    ];
   default:
    return [
     ...baseItems,
     { path: "/upload", label: t("DEPLOY FILES"), icon: "fa-cloud-arrow-up" },
     { path: "/documents", label: t("ARSENAL"), icon: "fa-folder-open" },
     { path: "/download", label: t("EXTRACT"), icon: "fa-download" }
    ];
  }
 };

function Sidebar() {
 const { t } = useTranslation();
 const user = JSON.parse(localStorage.getItem("user") || "{}");
 const role = user.role || "USER";
 const items = getMenuItems(role, t);
 if (!items.some((item) => item.label === t("ANALYTICS") || item.path === "/analytics")) {
  items.push({ path: "/analytics", label: t("ANALYTICS"), icon: "fa-chart-column" });
 }
 items.push({ path: "/settings", label: t("Settings"), icon: "fa-gear" });

 return (
  <div>
   <div className="p-4 border-bottom" style={{ borderColor: "var(--border-color)" }}>
    <span className="vault-logo" aria-hidden="true" />
    <div className="mt-3 fw-bold text-break">{user.firstName} {user.lastName}</div>
    <div className="small">{ROLES[role]?.name || role}</div>
    <div className="text-professional-muted small text-break">{user.email}</div>
   </div>
   <nav className="p-3" aria-label="Main">
    {items.map((item) => (
     <NavLink key={item.path} to={item.path} end className="vault-nav-link">
      <i className={`fas ${item.icon}`} aria-hidden="true"></i>
      {item.label}
     </NavLink>
    ))}
   </nav>
  </div>
 );
}

export default Sidebar;
