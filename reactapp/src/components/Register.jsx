import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../api";
import { useTranslation } from "../utils/translations";

function Register() {
 const [formData, setFormData] = useState({
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  company: "",
  role: "",
  agreeTerms: false
 });
 const [error, setError] = useState("");
 const [loading, setLoading] = useState(false);
 const [showPassword, setShowPassword] = useState(false);
 const [showConfirmPassword, setShowConfirmPassword] = useState(false);
 const [passwordStrength, setPasswordStrength] = useState(0);
 const navigate = useNavigate();
 const { t } = useTranslation();

 const handleChange = (e) => {
  const { name, value, type, checked } = e.target;
  setFormData({ 
   ...formData, 
   [name]: type === 'checkbox' ? checked : value 
  });
  
  if (name === 'password') {
   calculatePasswordStrength(value);
  }
 };

 const calculatePasswordStrength = (password) => {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[a-z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;
  setPasswordStrength(strength);
 };

 const getStrengthColor = () => {
  switch (passwordStrength) {
   case 0:
   case 1: return '#dc3545';
   case 2: return '#fd7e14';
   case 3: return '#ffc107';
   case 4:
   case 5: return '#28a745';
   default: return '#6c757d';
  }
 };

 const getStrengthText = () => {
  switch (passwordStrength) {
   case 0:
   case 1: return 'Weak';
   case 2: return 'Fair';
   case 3: return 'Good';
   case 4:
   case 5: return 'Strong';
   default: return '';
  }
 };

 const handleRegister = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");
  
  if (formData.password !== formData.confirmPassword) {
   setError("Passwords do not match");
   setLoading(false);
   return;
  }
  
  if (passwordStrength < 3) {
   setError("Password is too weak. Please use a stronger password.");
   setLoading(false);
   return;
  }
  
  if (!formData.agreeTerms) {
   setError("Please accept the terms and conditions");
   setLoading(false);
   return;
  }
  
  try {
   await signup(formData);
   navigate("/login");
  } catch (err) {
   setError(err.response?.data?.message || "Registration failed");
  }
  setLoading(false);
 };

 return (
  <div className="vh-100 d-flex theme-adaptive-bg" style={{ overflow: "hidden" }}>
   {/* Left Panel - Registration Benefits */}
   <div className="col-lg-6 d-none d-lg-flex flex-column justify-content-center p-3 position-relative overflow-hidden theme-adaptive-left-panel" style={{ maxHeight: "100vh", overflowY: "auto" }}>
    
    <div className="position-relative" style={{ zIndex: 2 }}>
     {/* Registration Branding */}
     <div className="mb-5">
      <div className="d-flex align-items-center mb-4">
       <div className="me-4">
        <img src="https://i.postimg.cc/Kv8cXJ90/Create-a-sleek-modern-logo-icon-representing-a-Digital-Document-Vault-The-logo-should-visually-con.png" alt="Sigma Vault Logo" style={{ width: "140px", height: "96.2px", objectFit: "contain", filter: "drop-shadow(0 4px 8px rgba(212, 175, 55, 0.5))" }} />
       </div>
       <div>
        <h1 className="sigma-text-gold fw-bold mb-1" style={{ fontSize: "3rem", letterSpacing: "3px" }}>{t("JOIN DOCUMENT")}</h1>
        <p className="text-white-50 fs-5 mb-0">{t("Enterprise Account Creation")}</p>
        <p className="text-white-50 small mb-0 mt-2">{t("Founded by")} <span className="sigma-text-gold fw-semibold">Parthiban</span> • <span className="sigma-text-gold fw-semibold">{t("Bloopers Inc")}</span></p>
       </div>
      </div>
     </div>

     {/* Registration Benefits */}
     <div className="mb-5">
      <h2 className="text-white fw-bold mb-4" style={{ fontSize: "2.5rem" }}>
       {t("Start Your")} <span className="sigma-text-gold">{t("Secure Journey")}</span>
      </h2>
      <p className="text-white-50 fs-4 lh-base mb-5">
       Join thousands of professionals who trust Document Vault with their most critical documents. 
       Get instant access to enterprise-grade security and intelligent document management.
      </p>
     </div>

     {/* Benefits Grid */}
     <div className="row g-4 mb-5">
      <div className="col-md-6">
       <div className="d-flex align-items-start p-4 rounded-4 feature-card-bg" style={{ backdropFilter: "blur(10px)" }}>
        <div className="me-4">
         <div className="d-flex align-items-center justify-content-center feature-icon-bg" style={{ 
          width: "60px", 
          height: "60px", 
          borderRadius: "15px"
         }}>
          <i className="fas fa-rocket fa-2x" style={{ color: "var(--sigma-black)" }}></i>
         </div>
        </div>
        <div>
         <h4 className="sigma-text-gold fw-bold mb-2">{t("Instant Setup")}</h4>
         <p className="text-white-50 mb-0 small">{t("Get started in under 2 minutes")}</p>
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
          <i className="fas fa-gift fa-2x" style={{ color: "var(--sigma-black)" }}></i>
         </div>
        </div>
        <div>
         <h4 className="sigma-text-gold fw-bold mb-2">Free Trial</h4>
         <p className="text-white-50 mb-0 small">30-day premium trial with full access to all enterprise features</p>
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
          <i className="fas fa-headset fa-2x" style={{ color: "var(--sigma-black)" }}></i>
         </div>
        </div>
        <div>
         <h4 className="sigma-text-gold fw-bold mb-2">24/7 Support</h4>
         <p className="text-white-50 mb-0 small">Dedicated customer success team available around the clock</p>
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
          <i className="fas fa-medal fa-2x" style={{ color: "var(--sigma-black)" }}></i>
         </div>
        </div>
        <div>
         <h4 className="sigma-text-gold fw-bold mb-2">Role Based</h4>
         <p className="text-white-50 mb-0 small">Each role gets its own dashboard and menu</p>
        </div>
       </div>
      </div>
     </div>

    </div>
   </div>

   {/* Right Panel - Registration Form */}
   <div className="col-lg-6 d-flex align-items-center justify-content-center p-2 position-relative theme-adaptive-right-panel" style={{ maxHeight: "100vh", overflowY: "auto" }}>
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
     <div className="text-center mb-4">
      <div className="mb-3">
       <img src="https://i.postimg.cc/Kv8cXJ90/Create-a-sleek-modern-logo-icon-representing-a-Digital-Document-Vault-The-logo-should-visually-con.png" alt="Sigma Vault Logo" style={{ width: "120px", height: "96.2px", objectFit: "contain", filter: "drop-shadow(0 4px 8px rgba(212, 175, 55, 0.5))" }} />
      </div>
      <h2 className="sigma-text-gold fw-bold mb-2" style={{ fontSize: "2rem", letterSpacing: "1px" }}>{t("CREATE ACCOUNT")}</h2>
      <p className="text-white-50">{t("Join the secure document revolution")}</p>
     </div>

     {/* Registration Form */}
     <div className="sigma-card p-3 position-relative overflow-hidden form-card-bg">
      <div className="position-absolute top-0 start-0 w-100 form-card-border" style={{ height: "3px" }}></div>
      
      {error && (
       <div className="sigma-alert-danger p-3 mb-4 text-center rounded-3 d-flex align-items-center">
        <i className="fas fa-exclamation-triangle me-2"></i>
        <span>{error}</span>
       </div>
      )}
      
      <form onSubmit={handleRegister}>
       <div className="row">
        <div className="col-12 col-md-6 mb-3">
         <label className="form-label sigma-text-gold fw-semibold mb-2">
          <i className="fas fa-user me-2"></i>{t("Full Name")}
         </label>
         <input
          type="text"
          name="name"
          className="form-control sigma-input"
          placeholder={t("Enter full name")}
          value={formData.name}
          onChange={handleChange}
          required
          style={{ padding: "14px 16px", fontSize: "14px" }}
         />
        </div>
        
        <div className="col-12 col-md-6 mb-3">
         <label className="form-label sigma-text-gold fw-semibold mb-2">
          <i className="fas fa-building me-2"></i>{t("Company")}
         </label>
         <input
          type="text"
          name="company"
          className="form-control sigma-input"
          placeholder={t("Company name")}
          value={formData.company}
          onChange={handleChange}
          style={{ padding: "14px 16px", fontSize: "14px" }}
         />
        </div>
       </div>
       
       <div className="mb-3">
        <label className="form-label sigma-text-gold fw-semibold mb-2">
         <i className="fas fa-envelope me-2"></i>{t("Email Address")}
        </label>
        <input
         type="email"
         name="email"
         className="form-control sigma-input"
         placeholder={t("Enter business email")}
         value={formData.email}
         onChange={handleChange}
         required
         style={{ padding: "14px 16px", fontSize: "14px" }}
        />
       </div>
       
       <div className="mb-3">
        <label className="form-label sigma-text-gold fw-semibold mb-2">
         <i className="fas fa-user-tag me-2"></i>{t("Role")}
        </label>
        <select
         name="role"
         className="form-control sigma-input"
         value={formData.role}
         onChange={handleChange}
         required
         style={{ padding: "14px 16px", fontSize: "14px" }}
        >
         <option value="">{t("Select your role")}</option>
         <option value="USER">{t("User")}</option>
         <option value="ADMIN">{t("Admin")}</option>
         <option value="SYSTEM_ADMINISTRATOR">{t("System Administrator")}</option>
         <option value="VAULT_OWNER">{t("Vault Owner")}</option>
         <option value="DOCUMENT_ADMINISTRATOR">{t("Document Administrator")}</option>
         <option value="SECURITY_MANAGER">{t("Security Manager")}</option>
         <option value="COMPLIANCE_OFFICER">{t("Compliance Officer")}</option>
         <option value="BUSINESS_MANAGER">{t("Business Manager")}</option>
         <option value="COLLABORATOR">{t("Collaborator")}</option>
         <option value="VIEWER">{t("Viewer")}</option>
         <option value="EXTERNAL_AUDITOR">{t("External Auditor")}</option>
         <option value="GUEST_USER">{t("Guest User")}</option>
        </select>
       </div>
       
       <div className="mb-3">
        <label className="form-label sigma-text-gold fw-semibold mb-2">
         <i className="fas fa-lock me-2"></i>{t("Password")}
        </label>
        <div className="position-relative">
         <input
          type={showPassword ? "text" : "password"}
          name="password"
          className="form-control sigma-input"
          placeholder={t("Create secure password")}
          value={formData.password}
          onChange={handleChange}
          required
          style={{ padding: "14px 16px", paddingRight: "50px", fontSize: "14px" }}
         />
         <button
          type="button"
          className="btn position-absolute top-50 end-0 translate-middle-y me-2 p-1"
          onClick={() => setShowPassword(!showPassword)}
          style={{ background: "none", border: "none", color: "var(--sigma-gold)" }}
         >
          <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
         </button>
        </div>
        {formData.password && (
         <div className="mt-2">
          <div className="d-flex align-items-center justify-content-between mb-1">
           <span className="small text-white-50">{t("Password Strength:")}</span>
           <span className="small fw-semibold" style={{ color: getStrengthColor() }}>{t(getStrengthText())}</span>
          </div>
          <div className="progress" style={{ height: "4px" }}>
           <div 
            className="progress-bar" 
            style={{ 
             width: `${(passwordStrength / 5) * 100}%`,
             backgroundColor: getStrengthColor()
            }}
           ></div>
          </div>
         </div>
        )}
       </div>
       
       <div className="mb-4">
        <label className="form-label sigma-text-gold fw-semibold mb-2">
         <i className="fas fa-shield-alt me-2"></i>{t("Confirm Password")}
        </label>
        <div className="position-relative">
         <input
          type={showConfirmPassword ? "text" : "password"}
          name="confirmPassword"
          className="form-control sigma-input"
          placeholder={t("Confirm your password")}
          value={formData.confirmPassword}
          onChange={handleChange}
          required
          style={{ padding: "14px 16px", paddingRight: "50px", fontSize: "14px" }}
         />
         <button
          type="button"
          className="btn position-absolute top-50 end-0 translate-middle-y me-2 p-1"
          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          style={{ background: "none", border: "none", color: "var(--sigma-gold)" }}
         >
          <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
         </button>
        </div>
       </div>
       
       <div className="mb-4">
        <div className="form-check">
         <input 
          className="form-check-input" 
          type="checkbox" 
          name="agreeTerms"
          id="agreeTerms"
          checked={formData.agreeTerms}
          onChange={handleChange}
          style={{ accentColor: "var(--sigma-gold)" }}
         />
         <label className="form-check-label text-white-50 small" htmlFor="agreeTerms">
          {t("I agree to the")} <Link to="/terms" className="sigma-text-gold text-decoration-none">{t("Terms of Service")}</Link> {t("and")} <Link to="/privacy" className="sigma-text-gold text-decoration-none">{t("Privacy Policy")}</Link>
         </label>
        </div>
       </div>
       
       <button 
        type="submit" 
        className="btn sigma-btn-primary w-100 mb-4 position-relative overflow-hidden"
        disabled={loading}
        style={{ padding: "16px", fontSize: "15px", fontWeight: "700", letterSpacing: "1px" }}
       >
        {loading ? (
         <div className="d-flex align-items-center justify-content-center">
          <div className="spinner-border spinner-border-sm me-2" role="status"></div>
          {t("CREATING ACCOUNT...")}
         </div>
        ) : (
         <div className="d-flex align-items-center justify-content-center">
          <i className="fas fa-rocket me-2"></i>
          {t("CREATE SECURE ACCOUNT")}
         </div>
        )}
       </button>
      </form>
      
      {/* Footer */}
      <div className="text-center">
       <p className="mb-0">
        <span className="text-white-50">{t("Already have an account?")} </span>
        <Link to="/login" className="sigma-text-gold text-decoration-none fw-bold">
         {t("Sign In Here")}
        </Link>
       </p>
      </div>
     </div>
    </div>
   </div>
  </div>
 );
}

export default Register;