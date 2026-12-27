import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "../utils/translations";

function Home({ documents = [] }) {
 const { t } = useTranslation();
 const features = [
  { title: t("Upload"), desc: t("Add a document"), path: "/upload", icon: "⚡" },
  { title: t("MANAGE"), desc: t("Complete control over your digital assets"), path: "/documents", icon: "🎯" },
  { title: t("Download"), desc: t("Instant access to your files anywhere, anytime"), path: "/download", icon: "🚀" },
  { title: t("SECURE"), desc: t("Remove documents you no longer need"), path: "/delete", icon: "🛡️" }
 ];

 return (
  <div className="container-fluid px-4">
   {/* Hero Section */}
   <div className="text-center mb-5">
    <div className="display-3 mb-3 text-professional-primary">
     📁 {t("DOCUMENT VAULT")}
    </div>
    <h1 className="text-professional-accent fw-bold mb-3">
     {t("SECURE DOCUMENT MANAGEMENT")}
    </h1>
    <p className="lead text-professional-muted mb-4">
     {t("The ultimate secure document management system")}
    </p>
   </div>

   {/* Application Details */}
   <div className="row mb-5">
    <div className="col-lg-8 mx-auto">
     <div className="professional-card p-4 mb-4">
      <h3 className="text-professional-accent fw-bold mb-3">🎯 {t("WHAT IS DIGITAL DOCUMENT VAULT?")}</h3>
      <p className="text-professional-muted mb-3">
       {t("Digital Document Vault description")}
      </p>
      
      <h4 className="text-professional-accent fw-bold mb-3">⚡ {t("WHY CHOOSE DIGITAL DOCUMENT VAULT?")}</h4>
      <div className="row">
       <div className="col-md-6">
        <ul className="list-unstyled text-professional-muted">
         <li className="mb-2">🚀 <strong>{t("Lightning Fast")}:</strong> {t("Instant upload/download")}</li>
         <li className="mb-2">📱 <strong>{t("Cross-Platform")}:</strong> {t("Access anywhere, anytime")}</li>
        </ul>
       </div>
       <div className="col-md-6">
        <ul className="list-unstyled text-professional-muted">
         <li className="mb-2">👥 <strong>{t("Team Collaboration")}:</strong> {t("Secure sharing features")}</li>
        </ul>
       </div>
      </div>
      
     </div>
    </div>
   </div>

   {/* Feature Cards */}
   <div className="row g-4 mb-5">
    {features.map((f, idx) => (
     <div className="col-lg-3 col-md-6" key={idx}>
      <div className="professional-card p-4 h-100 text-center">
       <div className="display-4 mb-3">{f.icon}</div>
       <h5 className="text-professional-accent fw-bold mb-3">{f.title}</h5>
       <p className="text-professional-muted mb-4">{f.desc}</p>
       <Link to={f.path} className="btn btn-professional-secondary w-100">
        {t("ACCESS")} {f.title}
       </Link>
      </div>
     </div>
    ))}
   </div>

   {/* Document Statistics */}
   <div className="row mb-5">
    <div className="col-lg-8 mx-auto">
     <div className="professional-card p-4">
      <h3 className="text-professional-accent fw-bold mb-4 text-center">📊 {t("VAULT STATISTICS")}</h3>
      <div className="row text-center">
       <div className="col-12">
        <div className="text-professional-accent display-5 fw-bold">{documents.length}</div>
        <div className="text-professional-muted">{t("Total Files")}</div>
       </div>
      </div>
     </div>
    </div>
   </div>

   {/* Recent Documents */}
   {documents.length > 0 && (
    <div className="row">
     <div className="col-12">
      <div className="professional-card p-4">
       <h3 className="text-professional-accent fw-bold mb-4">📋 {t("RECENT DOCUMENTS")}</h3>
       <div className="table-responsive">
        <table className="table">
         <thead>
          <tr>
           <th>{t("DOCUMENT TITLE")}</th>
           <th>{t("CATEGORY")}</th>
           <th>{t("Upload Date")}</th>
           <th>{t("STATUS")}</th>
          </tr>
         </thead>
         <tbody>
          {documents.slice(0, 5).map((doc) => (
           <tr key={doc.id}>
            <td className="fw-bold">{doc.documentTitle}</td>
            <td>{doc.category}</td>
            <td>{new Date(doc.uploadDate).toLocaleDateString()}</td>
            <td><span className="text-professional-accent">✓ {t("SECURED")}</span></td>
           </tr>
          ))}
         </tbody>
        </table>
       </div>
      </div>
     </div>
    </div>
   )}
  </div>
 );
}

export default Home;


        