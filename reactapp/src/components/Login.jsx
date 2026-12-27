import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api";
import { useTranslation } from "../utils/translations";

function Login() {
 const [formData, setFormData] = useState({ email: "", password: "" });
 const [error, setError] = useState("");
 const [loading, setLoading] = useState(false);
 const [showPassword, setShowPassword] = useState(false);
 const navigate = useNavigate();
 const { t } = useTranslation();

 const handleChange = (e) => {
  setFormData({ ...formData, [e.target.name]: e.target.value });
 };

 const handleLogin = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");
  
  try {
   const response = await login(formData);
   localStorage.setItem("token", response.data.token);
   localStorage.setItem("user", JSON.stringify(response.data));
   
   // Navigate based on user role
   const userRole = response.data.role;
   switch(userRole) {
    case 'SYSTEM_ADMINISTRATOR':
     navigate("/system-admin");
     break;
    case 'VAULT_OWNER':
     navigate("/vault-owner");
     break;
    case 'DOCUMENT_ADMINISTRATOR':
     navigate("/doc-admin");
     break;
    case 'SECURITY_MANAGER':
     navigate("/security-manager");
     break;
    case 'COMPLIANCE_OFFICER':
     navigate("/compliance");
     break;
    case 'BUSINESS_MANAGER':
     navigate("/business-manager");
     break;
    case 'COLLABORATOR':
     navigate("/collaborator");
     break;
    case 'VIEWER':
     navigate("/viewer");
     break;
    case 'EXTERNAL_AUDITOR':
     navigate("/auditor");
     break;
    case 'GUEST_USER':
     navigate("/guest");
     break;
    default:
     navigate("/home");
   }
  } catch (err) {
   setError(err.response?.data?.message || "Login failed");
  }
  setLoading(false);
 };

 const handleDefaultLogin = async (email, password) => {
  setFormData({ email, password });
  setLoading(true);
  setError("");
  
  try {
   const response = await login({ email, password });
   localStorage.setItem("token", response.data.token);
   localStorage.setItem("user", JSON.stringify(response.data));
   
   // Navigate based on user role
   const userRole = response.data.role;
   switch(userRole) {
    case 'SYSTEM_ADMINISTRATOR':
     navigate("/system-admin");
     break;
    case 'VAULT_OWNER':
     navigate("/vault-owner");
     break;
    case 'DOCUMENT_ADMINISTRATOR':
     navigate("/doc-admin");
     break;
    case 'SECURITY_MANAGER':
     navigate("/security-manager");
     break;
    case 'COMPLIANCE_OFFICER':
     navigate("/compliance");
     break;
    case 'BUSINESS_MANAGER':
     navigate("/business-manager");
     break;
    case 'COLLABORATOR':
     navigate("/collaborator");
     break;
    case 'VIEWER':
     navigate("/viewer");
     break;
    case 'EXTERNAL_AUDITOR':
     navigate("/auditor");
     break;
    case 'GUEST_USER':
     navigate("/guest");
     break;
    default:
     navigate("/home");
   }
  } catch (err) {
   setError(err.response?.data?.message || "Login failed");
  }
  setLoading(false);
 };

 return (
  <div className="vh-100 d-flex theme-adaptive-bg" style={{ overflow: "hidden" }}>
   {/* Left Panel - Branding & Features */}
   <div className="col-lg-7 d-none d-lg-flex flex-column justify-content-center p-4 position-relative overflow-hidden theme-adaptive-left-panel" style={{ maxHeight: "100vh", overflowY: "auto" }}>
    <div className="position-absolute w-100 h-100 top-0 start-0" style={{ 
     background: "radial-gradient(circle at 20% 20%, rgba(212, 175, 55, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(205, 127, 50, 0.1) 0%, transparent 50%)",
     zIndex: 1
    }}></div>
    
    <div className="position-relative" style={{ zIndex: 2 }}>
     {/* Logo & Brand */}
     <div className="mb-5">
      <div className="d-flex align-items-center mb-4">
       <div className="me-4">
        <img src="https://i.postimg.cc/Kv8cXJ90/Create-a-sleek-modern-logo-icon-representing-a-Digital-Document-Vault-The-logo-should-visually-con.png" alt="Sigma Vault Logo" style={{ width: "140px", height: "96.2px", objectFit: "contain", filter: "drop-shadow(0 4px 8px rgba(212, 175, 55, 0.5))" }} />
       </div>
       <div>
        <h1 className="sigma-text-gold fw-bold mb-1" style={{ fontSize: "3rem", letterSpacing: "3px" }}>{t("DOCUMENT VAULT")}</h1>
        <p className="text-white-50 fs-5 mb-0">{t("Enterprise Document Security Platform")}</p>
        <p className="text-white-50 small mb-0 mt-2">{t("Founded by")} <span className="sigma-text-gold fw-semibold">Parthiban</span> • <span className="sigma-text-gold fw-semibold">{t("Bloopers Inc")}</span></p>
       </div>
      </div>
     </div>

     {/* Feature Highlights */}
     <div className="mb-5">
      <h2 className="text-white fw-bold mb-4" style={{ fontSize: "2.5rem" }}>
       <span className="theme-light-text">{t("Role-Based")}</span> <span className="sigma-text-gold">{t("Document Storage")}</span>
      </h2>
      <p className="text-white-50 fs-4 lh-base mb-5">
       A student project for storing, finding and managing documents, with a different view for each role.
      </p>
     </div>

     {/* Feature Grid */}
     <div className="row g-3 mb-4">
      <div className="col-md-6">
       <div className="d-flex align-items-start p-4 rounded-4 feature-card-bg" style={{ backdropFilter: "blur(10px)" }}>
        <div className="me-4">
         <div className="d-flex align-items-center justify-content-center feature-icon-bg" style={{ 
          width: "60px", 
          height: "60px", 
          borderRadius: "15px"
         }}>
          <i className="fas fa-shield-alt fa-2x" style={{ color: "var(--sigma-black)" }}></i>
         </div>
        </div>
        <div>
         <h4 className="sigma-text-gold fw-bold mb-2">{t("Signed Sign-in")}</h4>
         <p className="text-white-50 mb-0 small">{t("Signing in gives a signed token (JWT)")}</p>
        </div>
       </div>
      </div>
      
      <div className="col-md-6">
       <div className="d-flex align-items-start p-4 rounded-4 feature-card-bg" style={{ backdropFilter: "blur(10px)" }}>
        <div className="me-4">
         <div className="d-flex align-items-center justify-content-center feature-icon-bg" style={{ 
          width: "60px", 
          height: "60px", 
          borderRadius: "15px"
         }}>
          <i className="fas fa-brain fa-2x" style={{ color: "var(--sigma-black)" }}></i>
         </div>
        </div>
        <div>
         <h4 className="sigma-text-gold fw-bold mb-2">{t("AI-Powered Search")}</h4>
         <p className="text-white-50 mb-0 small">{t("Intelligent document categorization")}</p>
        </div>
       </div>
      </div>
      
      <div className="col-md-6">
       <div className="d-flex align-items-start p-4 rounded-4 feature-card-bg" style={{ backdropFilter: "blur(10px)" }}>
        <div className="me-4">
         <div className="d-flex align-items-center justify-content-center feature-icon-bg" style={{ 
          width: "60px", 
          height: "60px", 
          borderRadius: "15px"
         }}>
          <i className="fas fa-users-cog fa-2x" style={{ color: "var(--sigma-black)" }}></i>
         </div>
        </div>
        <div>
         <h4 className="sigma-text-gold fw-bold mb-2">{t("Role-Based Access")}</h4>
         <p className="text-white-50 mb-0 small">{t("Granular permissions with multi-factor authentication")}</p>
        </div>
       </div>
      </div>
      
      <div className="col-md-6">
       <div className="d-flex align-items-start p-4 rounded-4 feature-card-bg" style={{ backdropFilter: "blur(10px)" }}>
        <div className="me-4">
         <div className="d-flex align-items-center justify-content-center feature-icon-bg" style={{ 
          width: "60px", 
          height: "60px", 
          borderRadius: "15px"
         }}>
          <i className="fas fa-chart-line fa-2x" style={{ color: "var(--sigma-black)" }}></i>
         </div>
        </div>
        <div>
         <h4 className="sigma-text-gold fw-bold mb-2">{t("Real-Time Analytics")}</h4>
         <p className="text-white-50 mb-0 small">{t("Comprehensive insights and audit trails")}</p>
        </div>
       </div>
      </div>
     </div>

    </div>
   </div>

   {/* Right Panel - Login Form */}
   <div className="col-lg-5 d-flex align-items-center justify-content-center p-3 position-relative theme-adaptive-right-panel" style={{ maxHeight: "100vh", overflowY: "auto" }}>
    {/* Animated Background */}
    <div className="position-absolute w-100 h-100 top-0 start-0" style={{ zIndex: 1, opacity: 0.6 }}>
     <div className="position-absolute" style={{ top: "0%", right: "0%", width: "300px", height: "300px", background: "linear-gradient(45deg, var(--sigma-gold), var(--sigma-bronze))", borderRadius: "50%", filter: "blur(60px)", animation: "float 6s ease-in-out infinite" }}></div>
     <div className="position-absolute" style={{ bottom: "0%", left: "0%", width: "250px", height: "250px", background: "linear-gradient(45deg, var(--sigma-bronze), var(--sigma-gold))", borderRadius: "50%", filter: "blur(50px)", animation: "float 8s ease-in-out infinite reverse" }}></div>
     <div className="position-absolute" style={{ top: "40%", right: "10%", width: "200px", height: "200px", background: "var(--sigma-gold)", borderRadius: "50%", filter: "blur(40px)", animation: "float 10s ease-in-out infinite" }}></div>
     <div className="position-absolute" style={{ top: "20%", left: "0%", width: "180px", height: "180px", background: "var(--sigma-bronze)", borderRadius: "50%", filter: "blur(35px)", animation: "float 12s ease-in-out infinite reverse" }}></div>
     <div className="position-absolute" style={{ bottom: "30%", right: "5%", width: "160px", height: "160px", background: "linear-gradient(135deg, var(--sigma-gold), var(--sigma-bronze))", borderRadius: "50%", filter: "blur(30px)", animation: "float 7s ease-in-out infinite" }}></div>
     <div className="position-absolute" style={{ top: "60%", left: "10%", width: "140px", height: "140px", background: "var(--sigma-gold)", borderRadius: "50%", filter: "blur(25px)", animation: "float 9s ease-in-out infinite reverse" }}></div>
     <div className="position-absolute" style={{ top: "10%", right: "30%", width: "120px", height: "120px", background: "var(--sigma-bronze)", borderRadius: "50%", filter: "blur(20px)", animation: "float 11s ease-in-out infinite" }}></div>
     <div className="position-absolute" style={{ bottom: "60%", left: "20%", width: "100px", height: "100px", background: "linear-gradient(90deg, var(--sigma-gold), var(--sigma-bronze))", borderRadius: "50%", filter: "blur(15px)", animation: "float 13s ease-in-out infinite reverse" }}></div>
    </div>
    <div className="w-100 position-relative" style={{ maxWidth: "450px", zIndex: 2 }}>
     {/* Header */}
     <div className="text-center mb-5">
      <div className="mb-4">
       <img src="https://i.postimg.cc/Kv8cXJ90/Create-a-sleek-modern-logo-icon-representing-a-Digital-Document-Vault-The-logo-should-visually-con.png" alt="Sigma Vault Logo" style={{ width: "120px", height: "96.2px", objectFit: "contain", filter: "drop-shadow(0 4px 8px rgba(212, 175, 55, 0.5))" }} />
      </div>
      <h2 className="sigma-text-gold fw-bold mb-2" style={{ fontSize: "2.2rem", letterSpacing: "1px" }}>{t("SECURE ACCESS")}</h2>
      <p className="text-white-50 fs-5">{t("Sign in to your protected vault")}</p>
     </div>

     {/* Login Form */}
     <div className="sigma-card p-4 position-relative overflow-hidden form-card-bg">
      <div className="position-absolute top-0 start-0 w-100 form-card-border" style={{ height: "3px" }}></div>
      
      {error && (
       <div className="sigma-alert-danger p-4 mb-4 text-center rounded-3 d-flex align-items-center">
        <i className="fas fa-exclamation-triangle me-3 fa-lg"></i>
        <span>{error}</span>
       </div>
      )}
      
      <form onSubmit={handleLogin}>
       <div className="mb-4">
        <label className="form-label sigma-text-gold fw-bold mb-3 d-flex align-items-center">
         <i className="fas fa-envelope me-2"></i>
         {t("Email Address")}
        </label>
        <input
         type="email"
         name="email"
         className="form-control sigma-input"
         placeholder={t("Enter your corporate email")}
         value={formData.email}
         onChange={handleChange}
         required
         style={{ padding: "14px 18px", fontSize: "15px", borderRadius: "10px" }}
        />
       </div>
       
       <div className="mb-4">
        <label className="form-label sigma-text-gold fw-bold mb-3 d-flex align-items-center">
         <i className="fas fa-lock me-2"></i>
         {t("Password")}
        </label>
        <div className="position-relative">
         <input
          type={showPassword ? "text" : "password"}
          name="password"
          className="form-control sigma-input"
          placeholder={t("Enter your secure password")}
          value={formData.password}
          onChange={handleChange}
          required
          style={{ padding: "14px 18px", paddingRight: "50px", fontSize: "15px", borderRadius: "10px" }}
         />
         <button
          type="button"
          className="btn position-absolute top-50 end-0 translate-middle-y me-3 p-2"
          onClick={() => setShowPassword(!showPassword)}
          style={{ background: "none", border: "none", color: "var(--sigma-gold)" }}
         >
          <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} fa-lg`}></i>
         </button>
        </div>
       </div>
       
       <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="form-check">
         <input className="form-check-input" type="checkbox" id="rememberMe" style={{ accentColor: "var(--sigma-gold)" }} />
         <label className="form-check-label text-white-50" htmlFor="rememberMe">
          {t("Remember me")}
         </label>
        </div>
        <Link to="/forgot-password" className="sigma-text-gold text-decoration-none fw-semibold">
         {t("Forgot Password?")}
        </Link>
       </div>
       
       <button 
        type="submit" 
        className="btn sigma-btn-primary w-100 mb-4 position-relative overflow-hidden"
        disabled={loading}
        style={{ padding: "14px", fontSize: "15px", fontWeight: "700", letterSpacing: "1px", borderRadius: "10px" }}
       >
        {loading ? (
         <div className="d-flex align-items-center justify-content-center">
          <div className="spinner-border spinner-border-sm me-3" role="status"></div>
          {t("AUTHENTICATING...")}
         </div>
        ) : (
         <div className="d-flex align-items-center justify-content-center">
          <i className="fas fa-shield-alt me-3"></i>
          {t("SECURE LOGIN")}
         </div>
        )}
       </button>
      </form>
      
      {/* Demo Access */}
      <div className="text-center mb-4">
       <div className="d-flex align-items-center mb-3">
        <hr className="flex-grow-1" style={{ borderColor: "var(--sigma-steel)" }} />
        <span className="px-3 sigma-text-gold fw-semibold small">{t("DEMO ACCESS")}</span>
        <hr className="flex-grow-1" style={{ borderColor: "var(--sigma-steel)" }} />
       </div>
       <div className="row g-2">
        <div className="col-6">
         <button 
          className="btn sigma-btn-secondary w-100 d-flex align-items-center justify-content-center"
          onClick={() => handleDefaultLogin('admin@docvault.com', 'admin123')}
          disabled={loading}
          style={{ padding: "14px 8px", fontSize: "13px" }}
         >
          <i className="fas fa-crown me-2"></i>
          {t("Admin Demo")}
         </button>
        </div>
        <div className="col-6">
         <button 
          className="btn sigma-btn-secondary w-100 d-flex align-items-center justify-content-center"
          onClick={() => handleDefaultLogin('user@docvault.com', 'user123')}
          disabled={loading}
          style={{ padding: "14px 8px", fontSize: "13px" }}
         >
          <i className="fas fa-user me-2"></i>
          {t("User Demo")}
         </button>
        </div>
       </div>
      </div>
      
      {/* Footer Links */}
      <div className="text-center">
       <p className="mb-3">
        <span className="text-white-50">{t("New to Document Vault?")} </span>
        <Link to="/register" className="sigma-text-gold text-decoration-none fw-bold">
         {t("Create Enterprise Account")}
        </Link>
       </p>
       <div className="d-flex justify-content-center gap-4">
        <Link to="/admin/login" className="text-white-50 text-decoration-none small d-flex align-items-center">
         <i className="fas fa-cog me-2"></i>{t("Admin Portal")}
        </Link>
        <Link to="/role-login" className="text-white-50 text-decoration-none small d-flex align-items-center">
         <i className="fas fa-users-cog me-2"></i>{t("Role Login")}
        </Link>
        <Link to="/help" className="text-white-50 text-decoration-none small d-flex align-items-center">
         <i className="fas fa-question-circle me-2"></i>{t("Help Center")}
        </Link>
       </div>
      </div>
     </div>
    </div>
   </div>
  </div>
 );
}

export default Login;