import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api";
import { useTranslation } from "../utils/translations";

const roleCredentials = {
  ADMIN: { email: "admin@docvault.com", password: "admin123", icon: "fa-crown", color: "#d4af37" },
  USER: { email: "user@docvault.com", password: "user123", icon: "fa-user", color: "#6c757d" },
  SYSTEM_ADMINISTRATOR: { email: "sysadmin@docvault.com", password: "sysadmin123", icon: "fa-cogs", color: "#dc3545" },
  VAULT_OWNER: { email: "vaultowner@docvault.com", password: "vaultowner123", icon: "fa-key", color: "#28a745" },
  DOCUMENT_ADMINISTRATOR: { email: "docadmin@docvault.com", password: "docadmin123", icon: "fa-file-alt", color: "#007bff" },
  SECURITY_MANAGER: { email: "securitymgr@docvault.com", password: "securitymgr123", icon: "fa-shield-alt", color: "#fd7e14" },
  COMPLIANCE_OFFICER: { email: "compliance@docvault.com", password: "compliance123", icon: "fa-balance-scale", color: "#6f42c1" },
  BUSINESS_MANAGER: { email: "businessmgr@docvault.com", password: "businessmgr123", icon: "fa-briefcase", color: "#20c997" },
  COLLABORATOR: { email: "collaborator@docvault.com", password: "collaborator123", icon: "fa-users", color: "#17a2b8" },
  VIEWER: { email: "viewer@docvault.com", password: "viewer123", icon: "fa-eye", color: "#6c757d" },
  EXTERNAL_AUDITOR: { email: "auditor@docvault.com", password: "auditor123", icon: "fa-search", color: "#e83e8c" },
  GUEST_USER: { email: "guest@docvault.com", password: "guest123", icon: "fa-user-clock", color: "#ffc107" }
};

function RoleBasedLogin() {
  const [selectedRole, setSelectedRole] = useState("");
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    const credentials = roleCredentials[role];
    setFormData({ email: credentials.email, password: credentials.password });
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
    <div className="vh-100 d-flex theme-adaptive-bg">
      <div className="w-100 d-flex align-items-center justify-content-center p-3">
        <div className="w-100" style={{ maxWidth: "1000px" }}>
          <div className="text-center mb-5">
            <img src="https://i.postimg.cc/Kv8cXJ90/Create-a-sleek-modern-logo-icon-representing-a-Digital-Document-Vault-The-logo-should-visually-con.png" 
                 alt="Sigma Vault Logo" className="mb-3" style={{ width: "100px", height: "80px" }} />
            <h2 className="sigma-text-gold fw-bold mb-3">ROLE-BASED ACCESS</h2>
            <p className="text-white-50 mb-0">Select your role to access the appropriate dashboard</p>
          </div>

          {!selectedRole ? (
            <div className="row g-4">
              {Object.entries(roleCredentials).map(([role, config]) => (
                <div key={role} className="col-xl-3 col-lg-4 col-md-6 col-sm-6">
                  <div 
                    className="sigma-card p-4 text-center cursor-pointer h-100 role-card"
                    onClick={() => handleRoleSelect(role)}
                    style={{ 
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                      borderLeft: `4px solid ${config.color}`,
                      minHeight: "160px"
                    }}
                  >
                    <i className={`fas ${config.icon} fa-2x mb-3`} style={{ color: config.color }}></i>
                    <h6 className="sigma-text-gold fw-bold mb-2">
                      {role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </h6>
                    <p className="text-white-50 small mb-0">{config.email}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="sigma-card p-4">
              <div className="text-center mb-4">
                <i className={`fas ${roleCredentials[selectedRole].icon} fa-3x mb-3`} 
                   style={{ color: roleCredentials[selectedRole].color }}></i>
                <h4 className="sigma-text-gold fw-bold">
                  {selectedRole.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} Login
                </h4>
              </div>

              {error && (
                <div className="sigma-alert-danger p-3 mb-3 text-center">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label sigma-text-gold fw-bold">Email</label>
                  <input
                    type="email"
                    className="form-control sigma-input"
                    value={formData.email}
                    readOnly
                  />
                </div>
                
                <div className="mb-4">
                  <label className="form-label sigma-text-gold fw-bold">Password</label>
                  <input
                    type="password"
                    className="form-control sigma-input"
                    value={formData.password}
                    readOnly
                  />
                </div>
                
                <div className="d-flex gap-3">
                  <button 
                    type="submit" 
                    className="btn sigma-btn-primary flex-grow-1"
                    disabled={loading}
                  >
                    {loading ? "Logging in..." : "Login"}
                  </button>
                  <button 
                    type="button" 
                    className="btn sigma-btn-secondary"
                    onClick={() => setSelectedRole("")}
                  >
                    Back
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="text-center mt-4">
            <Link to="/login" className="sigma-text-gold text-decoration-none">
              ← Back to Standard Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RoleBasedLogin;