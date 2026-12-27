import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getDocuments, deleteDocument, downloadDocument } from "../api";
import Pagination from "./Pagination";
import { useTranslation } from "../utils/translations";
import DocumentDialog from "../demo/DocumentDialog";

const DEMO = process.env.REACT_APP_DEMO === "true";

function ViewAllDocument() {
 const { t } = useTranslation();
 const [documents, setDocuments] = useState([]);
 const [filteredDocs, setFilteredDocs] = useState([]);
 const [search, setSearch] = useState("");
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");
 const [selectedCategory, setSelectedCategory] = useState("All");
 const [currentPage, setCurrentPage] = useState(1);
 const [itemsPerPage] = useState(9);
 const [opened, setOpened] = useState(null);
 const navigate = useNavigate();

 const categories = ["All", "Personal", "Business", "Legal", "Financial", "Medical", "Education", "Other"];

 useEffect(() => {
  fetchDocuments();
  window.addEventListener("vault-changed", fetchDocuments);
  return () => window.removeEventListener("vault-changed", fetchDocuments);
 }, []); // eslint-disable-line react-hooks/exhaustive-deps

 useEffect(() => {
  filterDocuments();
  setCurrentPage(1); // Reset to first page when filters change
 }, [documents, search, selectedCategory]); // eslint-disable-line react-hooks/exhaustive-deps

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

 const filterDocuments = () => {
  let filtered = documents;
  
  if (selectedCategory !== "All") {
   filtered = filtered.filter(doc => doc.description === selectedCategory);
  }
  
  if (search) {
   filtered = filtered.filter(doc => 
    doc.title.toLowerCase().includes(search.toLowerCase()) ||
    doc.description.toLowerCase().includes(search.toLowerCase())
   );
  }
  
  setFilteredDocs(filtered);
 };

 const handleDownload = async (id, title) => {
  try {
   const response = await downloadDocument(id);
   const url = window.URL.createObjectURL(new Blob([response.data]));
   const link = document.createElement('a');
   link.href = url;
   link.setAttribute('download', title);
   document.body.appendChild(link);
   link.click();
   link.remove();
  } catch (err) {
   setError(err.response?.data?.message || "Download failed");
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

 const getCurrentPageItems = () => {
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  return filteredDocs.slice(startIndex, endIndex);
 };

 const getFileIcon = (filename) => {
  const ext = filename.split('.').pop().toLowerCase();
  switch (ext) {
   case 'pdf': return <i className="fas fa-file-pdf" aria-hidden="true"></i>;
   case 'doc': case 'docx': return <i className="fas fa-file-word" aria-hidden="true"></i>;
   case 'xls': case 'xlsx': return <i className="fas fa-file-excel" aria-hidden="true"></i>;
   case 'ppt': case 'pptx': return <i className="fas fa-file-powerpoint" aria-hidden="true"></i>;
   case 'jpg': case 'jpeg': case 'png': return <i className="fas fa-file-image" aria-hidden="true"></i>;
   default: return <i className="fas fa-file-lines" aria-hidden="true"></i>;
  }
 };

 if (loading) {
  return (
   <div className="text-center py-5">
    <div className="text-professional-accent display-4 mb-3"><i className="fas fa-circle-notch" aria-hidden="true"></i></div>
    <div className="text-professional-muted">Loading arsenal...</div>
   </div>
  );
 }

 return (
  <div className="container-fluid">
   <div className="professional-card p-4 mb-4">
    <div className="text-center mb-4">
     <h2 className="text-professional-accent fw-bold mb-2">{t("🛡️ DOCUMENT ARSENAL")}</h2>
     <p className="text-professional-muted">{t("Your secure document repository")}</p>
    </div>

    {error && (
     <div className="alert-professional-danger p-3 mb-4 text-center">
      <div className="mb-2">{error}</div>
      {error.includes('Network Error') && (
       <div className="mt-2">
        <button 
         className="btn btn-sm btn-professional-secondary me-2"
         onClick={() => navigate('/login')}
        >
         Login Again
        </button>
        <button 
         className="btn btn-sm btn-professional-primary"
         onClick={fetchDocuments}
        >
         Retry
        </button>
       </div>
      )}
     </div>
    )}

    {/* Search and Filter Controls */}
    <div className="row mb-4">
     <div className="col-md-8">
      <div className="position-relative">
       <input
        type="text"
        aria-label="Search documents"
        className="form-control input-professional ps-5"
        placeholder={t("Search documents by title or category...")}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
       />
       <span className="position-absolute top-50 start-0 translate-middle-y ms-3 text-professional-accent">
        <i className="fas fa-magnifying-glass" aria-hidden="true"></i>
       </span>
      </div>
     </div>
     <div className="col-md-4">
      <select
       aria-label="Category"
       className="form-control input-professional"
       value={selectedCategory}
       onChange={(e) => setSelectedCategory(e.target.value)}
      >
       {categories.map(cat => (
        <option key={cat} value={cat}>{cat}</option>
       ))}
      </select>
     </div>
    </div>

    {/* Document Stats */}
    <div className="row mb-4">
     <div className="col-md-4">
      <div className="professional-card p-3 text-center">
       <div className="text-professional-accent display-6 fw-bold">{documents.length}</div>
       <div className="text-professional-muted small">{t("Total Documents")}</div>
      </div>
     </div>
     <div className="col-md-4">
      <div className="professional-card p-3 text-center">
       <div className="text-professional-accent display-6 fw-bold">{filteredDocs.length}</div>
       <div className="text-professional-muted small">{t("Filtered Results")}</div>
      </div>
     </div>
     <div className="col-md-4">
      <div className="professional-card p-3 text-center">
       <div className="text-professional-accent display-6 fw-bold">{new Set(documents.map(d => d.description)).size}</div>
       <div className="text-professional-muted small">{t("Categories")}</div>
      </div>
     </div>
    </div>

    {/* Documents Grid */}
    {filteredDocs.length > 0 ? (
     <>
      <div className="row">
       {getCurrentPageItems().map((doc) => (
        <div key={doc.id} className="col-lg-4 col-md-6 mb-4">
         <div className="professional-card p-4 h-100">
          <div className="d-flex align-items-start mb-3">
           <div className="me-3" style={{ fontSize: "2rem" }}>
            {getFileIcon(doc.fileName)}
           </div>
           <div className="flex-grow-1">
            <h6 className="text-professional-accent fw-bold mb-1">{doc.title}</h6>
            <div className="text-professional-muted small mb-2">
             <span className="badge" style={{ 
              background: "var(--gradient-primary)",
              color: "var(--bg-primary)"
             }}>
              {doc.description}
             </span>
            </div>
            <div className="text-professional-muted small">
             Owner: <span className="text-professional-accent">{doc.ownerName || 'Unknown'}</span><br/>
             Uploaded: {new Date(doc.uploadDate).toLocaleDateString()}
            </div>
           </div>
          </div>
          
          <div className="d-flex gap-2">
           {DEMO && <button
            className="btn btn-professional-secondary flex-fill"
            aria-label={`Open ${doc.title}`}
            onClick={() => setOpened(doc.id)}
           >
            {doc.canOpen ? "OPEN" : "DETAILS"}
           </button>}
           {(!DEMO || doc.canOpen) && <button
            className="btn btn-professional-secondary flex-fill"
            onClick={() => handleDownload(doc.id, doc.fileName)}
           >
            {t("🚀 EXTRACT")}
           </button>}
           {(!DEMO || doc.canChange) && <button
            className="btn btn-outline-danger"
            aria-label={`Delete ${doc.title}`}
            onClick={() => handleDelete(doc.id)}
           >
            <i className="fas fa-trash" aria-hidden="true"></i>
           </button>}
          </div>
         </div>
        </div>
       ))}
      </div>
      
      {/* Pagination */}
      <Pagination
       currentPage={currentPage}
       totalPages={Math.ceil(filteredDocs.length / itemsPerPage)}
       onPageChange={setCurrentPage}
       itemsPerPage={itemsPerPage}
       totalItems={filteredDocs.length}
       showInfo={true}
       size="md"
      />
     </>
    ) : (
     <div className="text-center py-5">
      <div className="text-professional-muted display-4 mb-3"><i className="fas fa-file-lines" aria-hidden="true"></i></div>
      <h5 className="text-professional-muted">{t("No documents found")}</h5>
      <p className="text-professional-muted">{t("Try adjusting your search or upload new documents")}</p>
      <button 
       className="btn btn-professional-primary mt-3"
       onClick={() => navigate("/upload")}
      >
       {t("DEPLOY NEW FILES")}
      </button>
     </div>
    )}

    {opened && <DocumentDialog id={opened} onClose={() => setOpened(null)} />}

    {/* Action Buttons */}
    <div className="d-flex justify-content-between align-items-center mt-4 pt-4 border-top" style={{ borderColor: "var(--border-color)" }}>
     <button
      className="btn btn-professional-secondary"
      onClick={() => navigate("/home")}
     >
      {t("← COMMAND CENTER")}
     </button>
     <button
      className="btn btn-professional-primary"
      onClick={() => navigate("/upload")}
     >
      {t("DEPLOY NEW FILES ⚡")}
     </button>
    </div>
   </div>
  </div>
 );
}

export default ViewAllDocument;

