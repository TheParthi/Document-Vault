import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api";
import { useTranslation } from "../utils/translations";


const roleCredentials = {
  ADMIN: { 
    email: "admin@docvault.com", 
    password: "admin123", 
    icon: "fas fa-crown", 
    color: "#007bff",
    title: "Administrator",
    description: "Full system access and management"
  },
  USER: { 
    email: "user@docvault.com", 
    password: "user123", 
    icon: "fas fa-user", 
    color: "#6c757d",
    title: "Standard User",
    description: "Document access and basic operations"
  },
  SYSTEM_ADMINISTRATOR: { 
    email: "sysadmin@docvault.com", 
    password: "sysadmin123", 
    icon: "fas fa-cogs", 
    color: "#dc3545",
    title: "System Administrator",
    description: "Complete system control and monitoring"
  },
  VAULT_OWNER: { 
    email: "vaultowner@docvault.com", 
    password: "vaultowner123", 
    icon: "fas fa-key", 
    color: "#28a745",
    title: "Vault Owner",
    description: "Vault management and permission control"
  },
  DOCUMENT_ADMINISTRATOR: { 
    email: "docadmin@docvault.com", 
    password: "docadmin123", 
    icon: "fas fa-file-alt", 
    color: "#007bff",
    title: "Document Administrator",
    description: "Document lifecycle and access management"
  },
  SECURITY_MANAGER: { 
    email: "securitymgr@docvault.com", 
    password: "securitymgr123", 
    icon: "fas fa-shield-alt", 
    color: "#fd7e14",
    title: "Security Manager",
    description: "Security monitoring and threat detection"
  },
  COMPLIANCE_OFFICER: { 
    email: "compliance@docvault.com", 
    password: "compliance123", 
    icon: "fas fa-balance-scale", 
    color: "#6f42c1",
    title: "Compliance Officer",
    description: "Regulatory compliance and audit management"
  },
  BUSINESS_MANAGER: { 
    email: "businessmgr@docvault.com", 
    password: "businessmgr123", 
    icon: "fas fa-briefcase", 
    color: "#20c997",
    title: "Business Manager",
    description: "Business operations and analytics"
  },
  COLLABORATOR: { 
    email: "collaborator@docvault.com", 
    password: "collaborator123", 
    icon: "fas fa-users", 
    color: "#17a2b8",
    title: "Collaborator",
    description: "Team collaboration and project management"
  },
  VIEWER: { 
    email: "viewer@docvault.com", 
    password: "viewer123", 
    icon: "fas fa-eye", 
    color: "#6c757d",
    title: "Viewer",
    description: "Read-only document access"
  },
  EXTERNAL_AUDITOR: { 
    email: "auditor@docvault.com", 
    password: "auditor123", 
    icon: "fas fa-search", 
    color: "#e83e8c",
    title: "External Auditor",
    description: "Audit access and compliance review"
  },
  GUEST_USER: { 
    email: "guest@docvault.com", 
    password: "guest123", 
    icon: "fas fa-user-clock", 
    color: "#6c757d",
    title: "Guest User",
    description: "Limited temporary access"
  }
};

function ProfessionalRoleLogin() {
  const [selectedRole, setSelectedRole] = useState("");
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState("dark");
  const navigate = useNavigate();
  const { t } = useTranslation();


  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "dark";
    setTheme(savedTheme);
    document.body.className = `theme-${savedTheme}`;
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.body.className = `theme-${newTheme}`;
  };

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    const credentials = roleCredentials[role];
    setFormData({ email: credentials.email, password: credentials.password });
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      const response = await login(formData);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data));
      
      // Navigate to role-specific dashboard
      const userRole = response.data.role;
      const roleRoutes = {
        'SYSTEM_ADMINISTRATOR': '/system-admin',
        'VAULT_OWNER': '/vault-owner',
        'DOCUMENT_ADMINISTRATOR': '/doc-admin',
        'SECURITY_MANAGER': '/security-manager',
        'COMPLIANCE_OFFICER': '/compliance',
        'BUSINESS_MANAGER': '/business-manager',
        'COLLABORATOR': '/collaborator',
        'VIEWER': '/viewer',
        'EXTERNAL_AUDITOR': '/auditor',
        'GUEST_USER': '/guest',
        'ADMIN': '/home',
        'USER': '/home'
      };
      
      navigate(roleRoutes[userRole] || '/home');
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed. Please check your credentials.");
    }
    setLoading(false);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="auth-container-professional">
      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="position-fixed top-0 end-0 m-4 btn btn-professional-secondary"
        style={{ zIndex: 1000 }}
      >
        <i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'} me-2`}></i>
        {theme === 'dark' ? t('Light') : t('Dark')}
      </button>

      <div className="container-fluid h-100 d-flex align-items-center justify-content-center p-4">
        <div className="w-100" style={{ maxWidth: "1200px" }}>
          
          {/* Header */}
          <div className="text-center mb-5">
            <div className="mb-4">
              <img 
                src="https://i.postimg.cc/Kv8cXJ90/Create-a-sleek-modern-logo-icon-representing-a-Digital-Document-Vault-The-logo-should-visually-con.png" 
                alt="Document Vault Logo" 
                className="mb-3" 
                style={{ width: "120px", height: "96px", objectFit: "contain" }} 
              />
            </div>
            <h1 className="text-professional-primary fw-bold mb-3" style={{ fontSize: "2.5rem" }}>
              {t("Document Vault")}
            </h1>
            <p className="text-professional-secondary fs-5 mb-4">
              {t("Professional Role-Based Access Portal")}
            </p>
            <div className="d-flex justify-content-center align-items-center gap-3 mb-4">
              <div className="d-flex align-items-center">
                <i className="fas fa-shield-alt text-professional-accent me-2"></i>
                <span className="text-professional-muted small">{t("Enterprise Security")}</span>
              </div>
              <div className="d-flex align-items-center">
                <i className="fas fa-users-cog text-professional-accent me-2"></i>
                <span className="text-professional-muted small">{t("Role-Based Access")}</span>
              </div>
              <div className="d-flex align-items-center">
                <i className="fas fa-chart-line text-professional-accent me-2"></i>
                <span className="text-professional-muted small">{t("Real-Time Analytics")}</span>
              </div>
            </div>
          </div>

          {!selectedRole ? (
            /* Role Selection Grid */
            <div className="professional-card p-4 mb-4">
              <h3 className="text-professional-primary text-center mb-4 fw-bold">
                {t("Select Your Role")}
              </h3>
              <div className="row g-4">
                {Object.entries(roleCredentials).map(([role, config]) => (
                  <div key={role} className="col-xl-3 col-lg-4 col-md-6">
                    <div 
                      className="role-card"
                      onClick={() => handleRoleSelect(role)}
                      tabIndex={0}
                      onKeyPress={(e) => e.key === 'Enter' && handleRoleSelect(role)}
                    >
                      <div className="role-icon" style={{ color: config.color }}>
                        <i className={config.icon}></i>
                      </div>
                      <h6 className="role-title">{config.title}</h6>
                      <p className="role-email">{config.email}</p>
                      <p className="text-professional-muted small mt-2 mb-0">
                        {config.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Login Form */
            <div className="row justify-content-center">
              <div className="col-lg-6 col-md-8">
                <div className="professional-card p-5">
                  <div className="text-center mb-4">
                    <div 
                      className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                      style={{ 
                        width: "80px", 
                        height: "80px", 
                        background: `linear-gradient(135deg, ${roleCredentials[selectedRole].color}, ${roleCredentials[selectedRole].color}90)`,
                        color: "white"
                      }}
                    >
                      <i className={`${roleCredentials[selectedRole].icon} fa-2x`}></i>
                    </div>
                    <h3 className="text-professional-primary fw-bold mb-2">
                      {roleCredentials[selectedRole].title}
                    </h3>
                    <p className="text-professional-muted">
                      {roleCredentials[selectedRole].description}
                    </p>
                  </div>

                  {error && (
                    <div className="alert-professional-danger mb-4 d-flex align-items-center">
                      <i className="fas fa-exclamation-triangle me-3"></i>
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleLogin}>
                    <div className="mb-4">
                      <label className="form-label text-professional-primary fw-semibold mb-2">
                        <i className="fas fa-envelope me-2"></i>
                        {t("Email Address")}
                      </label>
                      <input
                        type="email"
                        name="email"
                        className="form-control input-professional"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder={t("Enter your email address")}
                        required
                      />
                    </div>
                    
                    <div className="mb-4">
                      <label className="form-label text-professional-primary fw-semibold mb-2">
                        <i className="fas fa-lock me-2"></i>
                        {t("Password")}
                      </label>
                      <input
                        type="password"
                        name="password"
                        className="form-control input-professional"
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder={t("Enter your password")}
                        required
                      />
                    </div>
                    
                    <div className="d-flex gap-3 mb-4">
                      <button 
                        type="submit" 
                        className="btn btn-professional-primary flex-grow-1 d-flex align-items-center justify-content-center"
                        disabled={loading}
                        style={{ padding: "14px" }}
                      >
                        {loading ? (
                          <>
                            <div className="spinner-professional me-2"></div>
                            {t("Authenticating...")}
                          </>
                        ) : (
                          <>
                            <i className="fas fa-sign-in-alt me-2"></i>
                            {t("Secure Login")}
                          </>
                        )}
                      </button>
                      <button 
                        type="button" 
                        className="btn btn-professional-secondary"
                        onClick={() => setSelectedRole("")}
                        style={{ padding: "14px 20px" }}
                      >
                        <i className="fas fa-arrow-left"></i>
                      </button>
                    </div>
                  </form>

                  <div className="text-center">
                    <div className="d-flex align-items-center mb-3">
                      <hr className="flex-grow-1" style={{ borderColor: "var(--border-color)" }} />
                      <span className="px-3 text-professional-muted small">{t("Security Features")}</span>
                      <hr className="flex-grow-1" style={{ borderColor: "var(--border-color)" }} />
                    </div>
                    <div className="row g-3 text-center">
                      <div className="col-4">
                        <i className="fas fa-shield-alt text-professional-accent mb-2 d-block"></i>
                        <small className="text-professional-muted">{t("Signed Sign-in")}</small>
                      </div>
                      <div className="col-4">
                        <i className="fas fa-fingerprint text-professional-accent mb-2 d-block"></i>
                        <small className="text-professional-muted">{t("Role-Based")}</small>
                      </div>
                      <div className="col-4">
                        <i className="fas fa-history text-professional-accent mb-2 d-block"></i>
                        <small className="text-professional-muted">{t("Audit Logging")}</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer Links */}
          <div className="text-center mt-4">
            <div className="d-flex justify-content-center gap-4 flex-wrap">
              <Link 
                to="/login" 
                className="text-professional-accent text-decoration-none d-flex align-items-center"
              >
                <i className="fas fa-arrow-left me-2"></i>
                {t("Standard Login")}
              </Link>
              <Link 
                to="/admin/login" 
                className="text-professional-muted text-decoration-none d-flex align-items-center"
              >
                <i className="fas fa-cog me-2"></i>
                {t("Admin Portal")}
              </Link>
              <Link 
                to="/register" 
                className="text-professional-muted text-decoration-none d-flex align-items-center"
              >
                <i className="fas fa-user-plus me-2"></i>
                {t("Create Account")}
              </Link>
            </div>
            <div className="mt-3">
              <small className="text-professional-muted">
                {t("© 2024 Document Vault by Bloopers Inc. All rights reserved.")}
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfessionalRoleLogin;