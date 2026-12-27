import React, { useState, useEffect } from "react";
import { getDocuments, deleteDocument, downloadDocument, getUsers, deleteUser } from "../api";
import { useTranslation } from "../utils/translations";

const REMOVES_USERS = ['ADMIN', 'SYSTEM_ADMINISTRATOR'];

function AdminViewAllDocument() {
 const { t } = useTranslation();
 const [users, setUsers] = useState([]);
 const [documents, setDocuments] = useState([]);
 const [activeTab, setActiveTab] = useState('documents');
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");

 useEffect(() => {
  fetchDocuments();
  fetchUsers();
 }, []);

 const fetchDocuments = async () => {
  try {
   const response = await getDocuments();
   setDocuments(response.data || []);
   setError("");
  } catch (err) {
   console.error('Document fetch error:', err);
   setError("Failed to load documents");
   setDocuments([]);
  } finally {
   setLoading(false);
  }
 };

 const handleDelete = async (id) => {
  if (window.confirm("Are you sure you want to delete this document?")) {
   try {
    await deleteDocument(id);
    fetchDocuments();
   } catch (err) {
    setError(err.response?.data?.message || "Delete failed");
   }
  }
 };

 const handleDownload = async (doc) => {
  try {
   const response = await downloadDocument(doc.id);
   const url = window.URL.createObjectURL(new Blob([response.data]));
   const link = document.createElement('a');
   link.href = url;
   link.setAttribute('download', doc.fileName);
   link.click();
   window.URL.revokeObjectURL(url);
  } catch (err) {
   setError(err.response?.data?.message || "Download failed");
  }
 };

 const fetchUsers = async () => {
  try {
   const response = await getUsers();
   setUsers(response.data || []);
  } catch (err) {
   console.error('User fetch error:', err);
   setUsers([]);
  }
 };

 const handleDeleteUser = async (id) => {
  if (window.confirm("Delete this user and every document they uploaded?")) {
   try {
    await deleteUser(id);
    fetchUsers();
   } catch (err) {
    setError(err.response?.data?.message || "Delete user failed");
   }
  }
 };

 const formatFileSize = (bytes) => {
  if (!bytes) return 'Unknown';
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
 };

 return (
  <div className="container-fluid">
   <div className="d-flex justify-content-between align-items-center mb-4">
    <h2 className="sigma-text-gold fw-bold mb-0">{t("🔱 ADMIN CONTROL CENTER")}</h2>
    <div className="sigma-text-muted">{t("Users:")} {users.length} | {t("Documents:")} {documents.length}</div>
   </div>

   {error && (
    <div className="sigma-alert-danger p-3 mb-4 text-center">
     {error}
    </div>
   )}

   {/* Tab Navigation */}
   <div className="mb-4">
    <div className="sigma-card p-0">
     <div className="d-flex vault-tabs">
      <button 
       className={`btn flex-fill py-3 ${activeTab === 'users' ? 'sigma-btn-primary' : 'sigma-btn-secondary'}`}
       onClick={() => setActiveTab('users')}
      >
       {t("👥 USER MANAGEMENT")}
      </button>
      <button 
       className={`btn flex-fill py-3 ${activeTab === 'documents' ? 'sigma-btn-primary' : 'sigma-btn-secondary'}`}
       onClick={() => setActiveTab('documents')}
      >
       {t("📋 DOCUMENT OVERSIGHT")}
      </button>
     </div>
    </div>
   </div>

   {/* Users Tab */}
   {activeTab === 'users' && (
    <div className="sigma-card p-4">
     <h3 className="sigma-text-gold fw-bold mb-4">{t("👥 USER MANAGEMENT")}</h3>
     <div className="table-responsive">
      <table className="table sigma-table">
       <thead>
        <tr>
         <th>{t("ID")}</th>
         <th>{t("NAME")}</th>
         <th>{t("EMAIL")}</th>
         <th>{t("ROLE")}</th>
         <th>{t("CREATED")}</th>
         <th>{t("ACTIONS")}</th>
        </tr>
       </thead>
       <tbody>
        {users.map(user => (
         <tr key={user.id}>
          <td>{user.id}</td>
          <td className="fw-bold">{user.firstName} {user.lastName}</td>
          <td className="sigma-text-muted">{user.email}</td>
          <td><span className="sigma-text-gold">{user.role}</span></td>
          <td>{new Date(user.createdAt).toLocaleDateString()}</td>
          <td>
           <button 
            className="btn btn-sm btn-outline-danger" 
            onClick={() => handleDeleteUser(user.id)}
            disabled={user.role === 'ADMIN' || !REMOVES_USERS.includes(JSON.parse(localStorage.getItem('user') || '{}').role)}
           >
            {user.role === 'ADMIN' ? t('PROTECTED') : t('DELETE')}
           </button>
          </td>
         </tr>
        ))}
        {users.length === 0 && (
         <tr>
          <td colSpan="6" className="text-center sigma-text-muted">
           {t("No users found")}
          </td>
         </tr>
        )}
       </tbody>
      </table>
     </div>
    </div>
   )}

   {/* Documents Tab */}
   {activeTab === 'documents' && (loading ? (
    <div className="text-center py-5">
     <div className="sigma-text-gold display-4 mb-3"><i className="fas fa-circle-notch" aria-hidden="true"></i></div>
     <div className="sigma-text-muted">{t("Loading documents...")}</div>
    </div>
   ) : (
    <div className="sigma-card p-4">
     <h3 className="sigma-text-gold fw-bold mb-4">{t("📋 ALL DOCUMENTS")}</h3>
     <div className="table-responsive">
      <table className="table sigma-table">
       <thead>
        <tr>
         <th>{t("DOCUMENT")}</th>
         <th>{t("CATEGORY")}</th>
         <th>{t("FILE NAME")}</th>
         <th>{t("UPLOAD DATE")}</th>
         <th>{t("SIZE")}</th>
         <th>{t("ACTIONS")}</th>
        </tr>
       </thead>
       <tbody>
        {documents.map(doc => (
         <tr key={doc.id}>
          <td className="fw-bold">{doc.title}</td>
          <td>{doc.description}</td>
          <td className="sigma-text-muted">{doc.fileName}</td>
          <td>{new Date(doc.uploadDate).toLocaleDateString()}</td>
          <td>{formatFileSize(doc.fileSize)}</td>
          <td>
           <button className="btn btn-sm sigma-btn-secondary me-2" disabled={doc.canOpen === false} onClick={() => handleDownload(doc)}>{doc.canOpen === false ? "LOCKED" : t("DOWNLOAD")}</button>
           <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(doc.id)}>{t("DELETE")}</button>
          </td>
         </tr>
        ))}
       </tbody>
      </table>
     </div>
    </div>
   ))}
  </div>
 );
}

export default AdminViewAllDocument;