import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getDocuments, deleteDocument } from "../api";
import { useTranslation } from "../utils/translations";

function DeleteDocument() {
 const { t } = useTranslation();
 const [documents, setDocuments] = useState([]);
 const [filteredDocs, setFilteredDocs] = useState([]);
 const [search, setSearch] = useState("");
 const [selectedCategory, setSelectedCategory] = useState("All");
 const [selectedDocs, setSelectedDocs] = useState([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");
 const [success, setSuccess] = useState("");
 const [deleteMode, setDeleteMode] = useState("single"); // single or bulk
 const navigate = useNavigate();

 const categories = ["All", "Personal", "Business", "Legal", "Financial", "Medical", "Education", "Other"];

 useEffect(() => {
  fetchDocuments();
 }, []);

 useEffect(() => {
  filterDocuments();
 }, [documents, search, selectedCategory]); // eslint-disable-line react-hooks/exhaustive-deps

 const fetchDocuments = async () => {
  try {
   const response = await getDocuments();
   setDocuments(response.data);
   setError("");
  } catch (err) {
   setError("Failed to load documents from digital vault");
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

 const handleSingleDelete = async (id, title) => {
  if (window.confirm(`DANGER ZONE: Permanently eliminate "${title}"?\n\nThis action cannot be undone!`)) {
   try {
    await deleteDocument(id);
    setSuccess(`${title} has been eliminated from the digital vault`);
    fetchDocuments();
    setSelectedDocs([]);
   } catch (err) {
    setError(`Failed to eliminate ${title}`);
   }
  }
 };

 const handleBulkDelete = async () => {
  if (selectedDocs.length === 0) {
   setError("No targets selected for elimination");
   return;
  }

  if (window.confirm(`MASS ELIMINATION WARNING\n\nYou are about to permanently eliminate ${selectedDocs.length} documents.\n\nThis action cannot be undone! Continue?`)) {
   try {
    for (const docId of selectedDocs) {
     await deleteDocument(docId);
    }
    setSuccess(`${selectedDocs.length} documents eliminated successfully`);
    fetchDocuments();
    setSelectedDocs([]);
   } catch (err) {
    setError("Bulk elimination failed");
   }
  }
 };

 const toggleDocSelection = (docId) => {
  setSelectedDocs(prev => 
   prev.includes(docId) 
    ? prev.filter(id => id !== docId)
    : [...prev, docId]
  );
 };

 const selectAllDocs = () => {
  setSelectedDocs(filteredDocs.map(doc => doc.id));
 };

 const clearSelection = () => {
  setSelectedDocs([]);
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
    <div className="sigma-text-gold display-4 mb-3"><i className="fas fa-trash" aria-hidden="true"></i></div>
    <div className="sigma-text-muted">{t("Loading elimination targets...")}</div>
   </div>
  );
 }

 return (
  <div className="container-fluid">
   <div className="sigma-card p-4 mb-4">
    <div className="text-center mb-4">
     <h2 className="fw-bold mb-2" style={{ color: "var(--sigma-red)" }}>{t("💥 ELIMINATE FILES")}</h2>
     <p className="sigma-text-muted">{t("⚠️ DANGER ZONE - Permanent document elimination")}</p>
    </div>

    {error && (
     <div className="sigma-alert-danger p-3 mb-4 text-center">
      {error}
     </div>
    )}
    
    {success && (
     <div className="sigma-alert-success p-3 mb-4 text-center">
      {success}
     </div>
    )}

    {/* Mode Selection */}
    <div className="row mb-4">
     <div className="col-md-6">
      <div className="sigma-card p-3">
       <h5 className="sigma-text-gold fw-bold mb-3">{t("ELIMINATION MODE")}</h5>
       <div className="d-flex gap-3">
        <button
         className={`btn ${deleteMode === 'single' ? 'sigma-btn-primary' : 'sigma-btn-secondary'}`}
         onClick={() => setDeleteMode('single')}
        >
         {t("🎯 SINGLE TARGET")}
        </button>
        <button
         className={`btn ${deleteMode === 'bulk' ? 'sigma-btn-primary' : 'sigma-btn-secondary'}`}
         onClick={() => setDeleteMode('bulk')}
        >
         {t("💥 MASS ELIMINATION")}
        </button>
       </div>
      </div>
     </div>
     <div className="col-md-6">
      <div className="sigma-card p-3">
       <h5 className="sigma-text-gold fw-bold mb-3">{t("ELIMINATION STATS")}</h5>
       <div className="row text-center">
        <div className="col-6">
         <div className="sigma-text-gold fw-bold">{documents.length}</div>
         <div className="sigma-text-muted small">{t("Total Targets")}</div>
        </div>
        <div className="col-6">
         <div className="sigma-text-gold fw-bold">{selectedDocs.length}</div>
         <div className="sigma-text-muted small">{t("Selected")}</div>
        </div>
       </div>
      </div>
     </div>
    </div>

    {/* Search and Filter Controls */}
    <div className="row mb-4">
     <div className="col-md-8">
      <div className="position-relative">
       <input
        type="text"
        aria-label="Search documents"
        className="form-control sigma-input ps-5"
        placeholder={t("Search elimination targets...")}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
       />
       <span className="position-absolute top-50 start-0 translate-middle-y ms-3 sigma-text-gold">
        <i className="fas fa-magnifying-glass" aria-hidden="true"></i>
       </span>
      </div>
     </div>
     <div className="col-md-4">
      <select
       aria-label="Category"
       className="form-control sigma-input"
       value={selectedCategory}
       onChange={(e) => setSelectedCategory(e.target.value)}
      >
       {categories.map(cat => (
        <option key={cat} value={cat}>{cat}</option>
       ))}
      </select>
     </div>
    </div>

    {/* Bulk Actions */}
    {deleteMode === 'bulk' && (
     <div className="sigma-card p-3 mb-4">
      <div className="d-flex justify-content-between align-items-center">
       <div>
        <h6 className="sigma-text-gold fw-bold mb-0">{t("BULK OPERATIONS")}</h6>
        <small className="sigma-text-muted">{selectedDocs.length} {t("targets selected")}</small>
       </div>
       <div className="d-flex gap-2">
        <button className="btn sigma-btn-secondary btn-sm" onClick={selectAllDocs}>
         {t("SELECT ALL")}
        </button>
        <button className="btn sigma-btn-secondary btn-sm" onClick={clearSelection}>
         {t("CLEAR")}
        </button>
        <button 
         className="btn btn-sm"
         style={{ background: "var(--sigma-red)", color: "white" }}
         onClick={handleBulkDelete}
         disabled={selectedDocs.length === 0}
        >
         {t("💥 ELIMINATE SELECTED")}
        </button>
       </div>
      </div>
     </div>
    )}

    {/* Documents List */}
    {filteredDocs.length > 0 ? (
     <div className="row">
      {filteredDocs.map((doc) => (
       <div key={doc.id} className="col-lg-6 mb-3">
        <div className={`sigma-card p-3 ${
         selectedDocs.includes(doc.id) ? 'border-warning' : ''
        }`} style={{
         border: selectedDocs.includes(doc.id) ? '2px solid var(--sigma-gold)' : undefined
        }}>
         <div className="d-flex align-items-center">
          {deleteMode === 'bulk' && (
           <div className="me-3">
            <input
             type="checkbox"
             aria-label={`Select ${doc.title}`}
             className="form-check-input"
             checked={selectedDocs.includes(doc.id)}
             onChange={() => toggleDocSelection(doc.id)}
             style={{ transform: 'scale(1.2)' }}
            />
           </div>
          )}
          <div className="me-3" style={{ fontSize: "2rem" }}>
           {getFileIcon(doc.fileName)}
          </div>
          <div className="flex-grow-1">
           <h6 className="sigma-text-gold fw-bold mb-1">{doc.title}</h6>
           <div className="d-flex gap-2 mb-2">
            <span className="badge" style={{ 
             background: "linear-gradient(45deg, var(--sigma-gold), var(--sigma-bronze))",
             color: "var(--sigma-black)",
             fontSize: "0.7rem"
            }}>
             {doc.description}
            </span>
           </div>
           <div className="sigma-text-muted small">
            Owner: <span className="sigma-text-gold">{doc.ownerName || 'Unknown'}</span><br/>
            Created: {new Date(doc.uploadDate).toLocaleDateString()}
           </div>
          </div>
          {deleteMode === 'single' && (
           <button
            className="btn btn-sm"
            style={{ background: "var(--sigma-red)", color: "white" }}
            onClick={() => handleSingleDelete(doc.id, doc.title)}
           >
            {t("💥 ELIMINATE")}
           </button>
          )}
         </div>
        </div>
       </div>
      ))}
     </div>
    ) : (
     <div className="text-center py-5">
      <div className="sigma-text-muted display-4 mb-3"><i className="fas fa-file-lines" aria-hidden="true"></i></div>
      <h5 className="sigma-text-muted">{t("No elimination targets found")}</h5>
      <p className="sigma-text-muted">{t("No documents match your search criteria")}</p>
     </div>
    )}

    {/* Action Buttons */}
    <div className="d-flex justify-content-between align-items-center mt-4 pt-4 border-top sigma-border">
     <button
      className="btn sigma-btn-secondary"
      onClick={() => navigate("/home")}
     >
      {t("← COMMAND CENTER")}
     </button>
     <div className="d-flex gap-2">
      <button
       className="btn sigma-btn-secondary"
       onClick={() => navigate("/documents")}
      >
       {t("VIEW ARSENAL")}
      </button>
      <button
       className="btn sigma-btn-primary"
       onClick={() => navigate("/upload")}
      >
       {t("DEPLOY NEW FILES ⚡")}
      </button>
     </div>
    </div>
   </div>
  </div>
 );
}

export default DeleteDocument;

