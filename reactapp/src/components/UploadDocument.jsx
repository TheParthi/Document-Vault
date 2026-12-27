import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { uploadDocument } from "../api";
import { formatBytes } from "../utils/dashboardApi";
import { useTranslation } from "../utils/translations";

function UploadDocument() {
 const [formData, setFormData] = useState({
  title: "",
  category: ""
 });
 const [file, setFile] = useState(null);
 const [error, setError] = useState("");
 const [success, setSuccess] = useState("");
 const [loading, setLoading] = useState(false);
 const [dragActive, setDragActive] = useState(false);
 const navigate = useNavigate();
 const { t } = useTranslation();

 const handleChange = (e) => {
  setFormData({ ...formData, [e.target.name]: e.target.value });
 };

 const handleFileChange = (selectedFile) => {
  setFile(selectedFile);
  setError("");
 };

 const handleDrag = (e) => {
  e.preventDefault();
  e.stopPropagation();
  if (e.type === "dragenter" || e.type === "dragover") {
   setDragActive(true);
  } else if (e.type === "dragleave") {
   setDragActive(false);
  }
 };

 const handleDrop = (e) => {
  e.preventDefault();
  e.stopPropagation();
  setDragActive(false);
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
   handleFileChange(e.dataTransfer.files[0]);
  }
 };

 const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");
  setSuccess("");

  if (!formData.title || !formData.category || !file) {
   setError(t("All fields are required!"));
   setLoading(false);
   return;
  }

  try {
   const uploadData = new FormData();
   uploadData.append("title", formData.title);
   uploadData.append("category", formData.category);
   uploadData.append("file", file);

   await uploadDocument(uploadData);
   setSuccess(t("Document deployed successfully!"));
   setFormData({ title: "", category: "" });
   setFile(null);
  } catch (err) {
   setError(err.response?.data?.message || t("Upload failed. Please try again."));
  } finally {
   setLoading(false);
  }
 };

 return (
  <div className="container-fluid">
   <div className="row justify-content-center">
    <div className="col-lg-8">
     <div className="professional-card p-5">
      <div className="text-center mb-4">
       <h2 className="text-professional-accent fw-bold mb-2">{t("DEPLOY FILES")}</h2>
       <p className="text-professional-muted">{t("Upload documents to your digital vault")}</p>
      </div>

      {error && (
       <div role="alert" className="alert-professional-danger p-3 mb-4 text-center">
        {error}
       </div>
      )}
      
      {success && (
       <div role="alert" className="alert-professional-success p-3 mb-4 text-center">
        {success}
       </div>
      )}

      <form onSubmit={handleSubmit}>
       <div className="row mb-4">
        <div className="col-md-6">
         <label htmlFor="docTitle" className="text-professional-accent fw-bold mb-2">{t("DOCUMENT TITLE")}</label>
         <input
          type="text"
          id="docTitle"
          name="title"
          className="form-control input-professional"
          value={formData.title}
          onChange={handleChange}
          placeholder={t("Enter document title")}
          required
         />
        </div>
        <div className="col-md-6">
         <label htmlFor="docCategory" className="text-professional-accent fw-bold mb-2">{t("CATEGORY")}</label>
         <select
          id="docCategory"
          name="category"
          className="form-control input-professional"
          value={formData.category}
          onChange={handleChange}
          required
         >
          <option value="">{t("Select Category")}</option>
          <option value="Personal">{t("Personal")}</option>
          <option value="Business">{t("Business")}</option>
          <option value="Legal">{t("Legal")}</option>
          <option value="Financial">{t("Financial")}</option>
          <option value="Medical">{t("Medical")}</option>
          <option value="Education">{t("Education")}</option>
          <option value="Other">{t("Other")}</option>
         </select>
        </div>
       </div>

       {/* File Upload Area */}
       <div className="mb-4">
        <label className="text-professional-accent fw-bold mb-2">{t("FILE UPLOAD")}</label>
        <div
         role="button"
         tabIndex={0}
         aria-label={file ? `${file.name}. Choose a different file` : "Choose a file"}
         onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); document.getElementById("fileInput").click(); } }}
         className={`vault-drop professional-card p-4 text-center ${
          dragActive ? "border-warning" : ""
         }`}
         style={{
          border: dragActive ? "2px dashed var(--accent-primary)" : "2px dashed var(--border-color)",
          cursor: "pointer",
          transition: "all 0.3s ease"
         }}
         onDragEnter={handleDrag}
         onDragLeave={handleDrag}
         onDragOver={handleDrag}
         onDrop={handleDrop}
         onClick={() => document.getElementById("fileInput").click()}
        >
         <div className="display-4 mb-3"><i className="fas fa-file-lines" aria-hidden="true"></i></div>
         {file ? (
          <div>
           <div className="text-professional-accent fw-bold mb-2">✓ {t("FILE SELECTED")}</div>
           <div className="text-professional-muted">{file.name}</div>
           <div className="text-professional-muted small">
            {t("Size")}: {formatBytes(file.size)}
           </div>
          </div>
         ) : (
          <div>
           <div className="text-professional-accent fw-bold mb-2">{t("Drop files here")}</div>
           <div className="text-professional-muted">{t("Or click to browse files")}</div>
           <div className="text-professional-muted small mt-2">
            {t("Supported")}: PDF, DOCX, TXT, JPG, PNG (10 MB)
           </div>
          </div>
         )}
         <input
          id="fileInput"
          type="file"
          className="d-none"
          onChange={(e) => { if (e.target.files[0]) handleFileChange(e.target.files[0]); e.target.value = ""; }}
          accept=".pdf,.docx,.txt,.jpg,.jpeg,.png"
         />
        </div>
       </div>

       <div className="d-flex justify-content-between align-items-center">
        <button
         type="button"
         className="btn btn-professional-secondary"
         onClick={() => navigate("/home")}
        >
         ← {t("BACK TO")} {t("COMMAND CENTER")}
        </button>
        <button
         type="submit"
         className="btn btn-professional-primary"
         disabled={loading}
        >
         {loading ? t("DEPLOYING...") : t("DEPLOY FILE") + " "}
        </button>
       </div>
      </form>
     </div>
    </div>
   </div>
  </div>
 );
}

export default UploadDocument;


