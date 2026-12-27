import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import RoleQuickAccess from "./RoleQuickAccess";
import { signOut } from "../demo/vault";

const Layout = ({ children }) => {
 const [menuOpen, setMenuOpen] = useState(false);
 const location = useLocation();
 const navigate = useNavigate();

 useEffect(() => {
  setMenuOpen(false);
 }, [location.pathname]);

 useEffect(() => {
  const close = (e) => e.key === "Escape" && setMenuOpen(false);
  window.addEventListener("keydown", close);
  return () => window.removeEventListener("keydown", close);
 }, []);

 const logout = async () => {
  if (process.env.REACT_APP_DEMO === "true") await signOut().catch(() => {});
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  navigate("/login");
 };

 return (
  <div className="vault-shell">
   <div id="vault-sidebar" className={`vault-sidebar ${menuOpen ? "open" : ""}`}>
    <Sidebar />
   </div>
   {menuOpen && <div className="vault-scrim" onClick={() => setMenuOpen(false)} />}
   <div className="vault-main">
    <nav className="vault-topbar" aria-label="Account">
     <div className="d-flex align-items-center gap-2">
      <button type="button" className="vault-icon-button vault-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="vault-sidebar" aria-label={menuOpen ? "Close menu" : "Open menu"}>
       <i className={`fas ${menuOpen ? "fa-xmark" : "fa-bars"}`} aria-hidden="true"></i>
      </button>
      <div className="h5 mb-0 fw-bold">Document Vault</div>
     </div>
     <div className="d-flex align-items-center gap-2">
      <RoleQuickAccess />
      <button type="button" className="vault-icon-button" onClick={logout}>
       <i className="fas fa-right-from-bracket" aria-hidden="true"></i>
       <span className="visually-hidden">Log out</span>
      </button>
     </div>
    </nav>
    <main className="vault-content">{children}</main>
   </div>
  </div>
 );
};

export default Layout;
