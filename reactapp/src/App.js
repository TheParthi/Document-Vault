import React, { Suspense, lazy, useEffect, useState } from "react";
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/sigma-theme.css";
import "./styles/themes.css";
import "./styles/pagination.css";
import "./styles/auth-pages.css";
import "./styles/elegant-gold-theme.css";
import "./styles/role-based.css";
import "./styles/clean-theme-system.css";
import "./styles/vault-shell.css";
import { getDocuments } from "./api";
import { ThemeProvider } from "./context/ThemeContext";
import { ROLES } from "./utils/roles";

import Layout from "./components/Layout";
import UploadDocument from "./components/UploadDocument";
import DownloadDocument from "./components/DownloadDocument";
import ViewAllDocument from "./components/ViewAllDocument";
import AdminViewAllDocument from "./components/AdminViewAllDocument";
import DeleteDocument from "./components/DeleteDocument";
import Settings from "./components/Settings";
import Analytics from "./pages/Analytics";


// Browser-only demo (GitHub Pages)
import DemoBanner from "./demo/DemoBanner";
import DemoLogin from "./demo/DemoLogin";
import RoleDashboard from "./demo/RoleDashboard";

const DEMO = process.env.REACT_APP_DEMO === "true";
// Pages the browser-only demo does not use
const Home = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/Home"));
const Login = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/Login"));
const AdminLogin = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/AdminLogin"));
const ProfessionalRoleLogin = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/ProfessionalRoleLogin"));
const Register = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/Register"));
const DocumentList = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/DocumentList"));
const ProfessionalSystemAdminDashboard = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/dashboards/ProfessionalSystemAdminDashboard"));
const VaultOwnerDashboard = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/dashboards/VaultOwnerDashboard"));
const ProfessionalSecurityManagerDashboard = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/dashboards/ProfessionalSecurityManagerDashboard"));
const ComplianceOfficerDashboard = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/dashboards/ComplianceOfficerDashboard"));
const ViewerDashboard = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/dashboards/ViewerDashboard"));
const CollaboratorDashboard = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/dashboards/CollaboratorDashboard"));
const ExternalAuditorDashboard = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/dashboards/ExternalAuditorDashboard"));
const GuestUserDashboard = process.env.REACT_APP_DEMO === "true" ? null : lazy(() => import("./components/dashboards/GuestUserDashboard"));
const Router = DEMO ? HashRouter : BrowserRouter;

// Protected Route Component
const ProtectedRoute = ({ children }) => {
 const token = localStorage.getItem("token");
 return token ? children : <Navigate to="/login" replace />;
};

// Auth Route Component (redirect to home if already logged in)
const AuthRoute = ({ children }) => {
 const token = localStorage.getItem("token");
 const role = JSON.parse(localStorage.getItem("user") || "{}").role;
 return token ? <Navigate to={ROLES[role]?.path || "/home"} replace /> : children;
};

function App() {
 const [documents, setDocuments] = useState([]);
 const [error, setError] = useState(null);
 
 // ThemeProvider sets the theme class; this sets the page language.
 React.useEffect(() => {
  document.documentElement.lang = localStorage.getItem('language') || 'en';
 }, []);

 const fetchDocs = async () => {
  try {
   const res = await getDocuments();
   setDocuments(res.data || []);
   setError(null);
  } catch (err) {
   console.error('Error:', err);
   setDocuments([]);
   setError(null); // Don't show error, just use empty array
  }
 };

 useEffect(() => {
  if (!DEMO) fetchDocs();
 }, []);

 return (
  <ThemeProvider>
   <Suspense fallback={null}>
   <Router>
    <div className="App">
    {DEMO && <DemoBanner />}
    {!DEMO && <div style={{ display: 'none' }}>
     <h1>Digital Document Vault System</h1>
     <DocumentList documents={documents} onDelete={(id) => setDocuments(docs => docs.filter(d => d.id !== id))} />
    </div>}
    {error && (
     <div className="sigma-alert-danger p-3 mb-3 text-center position-fixed w-100" style={{ zIndex: 9999, top: 0 }}>
      {error}
     </div>
    )}
    
    <Routes>
     {/* Default route - redirect to login */}
     <Route path="/" element={<Navigate to="/login" replace />} />
     
     {/* Auth routes - show only when not logged in */}
     <Route path="/login" element={
      <AuthRoute>
       {DEMO ? <DemoLogin /> : <div className="auth-container">
        <Login />
       </div>}
      </AuthRoute>
     } />
     <Route path="/register" element={
      <AuthRoute>
       {DEMO ? <DemoLogin /> : <div className="auth-container">
        <Register />
       </div>}
      </AuthRoute>
     } />
     {!DEMO && <Route path="/admin/login" element={
      <AuthRoute>
       <div className="auth-container">
        <AdminLogin />
       </div>
      </AuthRoute>
     } />}
     {!DEMO && <Route path="/role-login" element={
      <AuthRoute>
       <ProfessionalRoleLogin />
      </AuthRoute>
     } />}
     
     {/* Protected routes - show only when logged in with Layout */}
     <Route path="/home" element={
      <ProtectedRoute>
       <Layout>
        {DEMO ? <RoleDashboard /> : <Home documents={documents} />}
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/upload" element={
      <ProtectedRoute>
       <Layout>
        <UploadDocument />
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/download" element={
      <ProtectedRoute>
       <Layout>
        <DownloadDocument />
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/documents" element={
      <ProtectedRoute>
       <Layout>
        <ViewAllDocument />
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/admin/documents" element={
      <ProtectedRoute>
       <Layout>
        <AdminViewAllDocument />
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/delete" element={
      <ProtectedRoute>
       <Layout>
        <DeleteDocument />
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/settings" element={
      <ProtectedRoute>
       <Layout>
        <Settings />
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/analytics" element={
      <ProtectedRoute>
       <Layout>
        <Analytics />
       </Layout>
      </ProtectedRoute>
     } />
     
     {/* Role-based Dashboard Routes */}
     <Route path="/system-admin" element={
      <ProtectedRoute>
       <Layout>
        {DEMO ? <RoleDashboard /> : <ProfessionalSystemAdminDashboard />}
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/vault-owner" element={
      <ProtectedRoute>
       <Layout>
        {DEMO ? <RoleDashboard /> : <VaultOwnerDashboard />}
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/security-manager" element={
      <ProtectedRoute>
       <Layout>
        {DEMO ? <RoleDashboard /> : <ProfessionalSecurityManagerDashboard />}
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/compliance" element={
      <ProtectedRoute>
       <Layout>
        {DEMO ? <RoleDashboard /> : <ComplianceOfficerDashboard />}
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/viewer" element={
      <ProtectedRoute>
       <Layout>
        {DEMO ? <RoleDashboard /> : <ViewerDashboard />}
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/collaborator" element={
      <ProtectedRoute>
       <Layout>
        {DEMO ? <RoleDashboard /> : <CollaboratorDashboard />}
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/doc-admin" element={
      <ProtectedRoute>
       <Layout>
        <AdminViewAllDocument />
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/business-manager" element={
      <ProtectedRoute>
       <Layout>
        <Analytics />
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/auditor" element={
      <ProtectedRoute>
       <Layout>
        {DEMO ? <RoleDashboard /> : <ExternalAuditorDashboard />}
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="/guest" element={
      <ProtectedRoute>
       <Layout>
        {DEMO ? <RoleDashboard /> : <GuestUserDashboard />}
       </Layout>
      </ProtectedRoute>
     } />
     <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
    </div>
   </Router>
   </Suspense>
  </ThemeProvider>
 );
}

export default App;
