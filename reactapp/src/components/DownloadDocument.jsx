import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDocuments, downloadDocument } from "../api";
import { formatBytes } from "../utils/dashboardApi";

const DownloadDocument = () => {
 const [documents, setDocuments] = useState([]);
 const [filteredDocs, setFilteredDocs] = useState([]);
 const [search, setSearch] = useState("");
 const [selectedCategory, setSelectedCategory] = useState("All");
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");
 const [downloadProgress, setDownloadProgress] = useState({});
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
   const res = await getDocuments();
   setDocuments(res.data);
   setError("");
  } catch (error) {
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

 const handleDownload = async (id, title) => {
  setDownloadProgress(prev => ({ ...prev, [id]: true }));
  
  try {
   const res = await downloadDocument(id);
   const url = window.URL.createObjectURL(new Blob([res.data]));
   const link = document.createElement("a");
   link.href = url;
   link.setAttribute("download", title || "document");
   document.body.appendChild(link);
   link.click();
   link.remove();
   window.URL.revokeObjectURL(url);
  } catch (error) {
   setError(`Failed to extract ${title}`);
  } finally {
   setDownloadProgress(prev => ({ ...prev, [id]: false }));
  }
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
    <div className="sigma-text-gold display-4 mb-3"><i className="fas fa-circle-notch" aria-hidden="true"></i></div>
    <div className="sigma-text-muted">Accessing vault...</div>
   </div>
  );
 }

 return (
  <div className="container-fluid">
   <div className="sigma-card p-4 mb-4">
    <div className="text-center mb-4">
     <h2 className="sigma-text-gold fw-bold mb-2">EXTRACT FILES</h2>
     <p className="sigma-text-muted">Download documents from your digital vault</p>
    </div>

    {error && (
     <div className="sigma-alert-danger p-3 mb-4 text-center">
      {error}
     </div>
    )}

    {/* Search and Filter Controls */}
    <div className="row mb-4">
     <div className="col-md-8">
      <div className="position-relative">
       <input
        type="text"
        aria-label="Search documents"
        className="form-control sigma-input ps-5"
        placeholder="Search files to extract..."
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

    {/* Download Stats */}
    <div className="row mb-4">
     <div className="col-md-4">
      <div className="sigma-card p-3 text-center">
       <div className="sigma-text-gold display-6 fw-bold">{documents.length}</div>
       <div className="sigma-text-muted small">Available Files</div>
      </div>
     </div>
     <div className="col-md-4">
      <div className="sigma-card p-3 text-center">
       <div className="sigma-text-gold display-6 fw-bold">{filteredDocs.length}</div>
       <div className="sigma-text-muted small">Ready to Extract</div>
      </div>
     </div>
    </div>

    {/* Documents List */}
    {filteredDocs.length > 0 ? (
     <div className="sigma-card p-4">
      <h4 className="sigma-text-gold fw-bold mb-4">EXTRACTION TARGETS</h4>
      <div className="row">
       {filteredDocs.map((doc) => (
        <div key={doc.id} className="col-lg-6 mb-3">
         <div className="sigma-card p-3">
          <div className="d-flex align-items-center">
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
             <span className="sigma-text-muted small">{formatBytes(doc.fileSize)}</span>
            </div>
            <div className="sigma-text-muted small">
             Owner: <span className="sigma-text-gold">{doc.ownerName || 'Unknown'}</span><br/>
             Uploaded: {new Date(doc.uploadDate).toLocaleDateString()}
            </div>
           </div>
           <button
            className="btn sigma-btn-primary"
            onClick={() => handleDownload(doc.id, doc.fileName)}
            disabled={downloadProgress[doc.id]}
           >
            {downloadProgress[doc.id] ? (
             <>
              <span className="spinner-border spinner-border-sm me-2"></span>
              EXTRACTING...
             </>
            ) : (
             "EXTRACT"
            )}
           </button>
          </div>
         </div>
        </div>
       ))}
      </div>
     </div>
    ) : (
     <div className="text-center py-5">
      <div className="sigma-text-muted display-4 mb-3"><i className="fas fa-file-lines" aria-hidden="true"></i></div>
      <h5 className="sigma-text-muted">No files available for extraction</h5>
      <p className="sigma-text-muted">Upload documents first or adjust your search criteria</p>
      <button 
       className="btn sigma-btn-primary mt-3"
       onClick={() => navigate("/upload")}
      >
       DEPLOY NEW FILES
      </button>
     </div>
    )}

    {/* Action Buttons */}
    <div className="d-flex justify-content-between align-items-center mt-4 pt-4 border-top sigma-border">
     <button
      className="btn sigma-btn-secondary"
      onClick={() => navigate("/home")}
     >
      ← COMMAND CENTER
     </button>
     <div className="d-flex gap-2">
      <button
       className="btn sigma-btn-secondary"
       onClick={() => navigate("/documents")}
      >
       VIEW ARSENAL
      </button>
      <button
       className="btn sigma-btn-primary"
       onClick={() => navigate("/upload")}
      >
       DEPLOY FILES 
      </button>
     </div>
    </div>
   </div>
  </div>
 );
};

export default DownloadDocument;


