import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api";

function AdminLogin() {
 const [formData, setFormData] = useState({ email: "", password: "" });
 const [error, setError] = useState("");
 const [loading, setLoading] = useState(false);
 const [showPassword, setShowPassword] = useState(false);
 const navigate = useNavigate();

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
   navigate("/home");
  } catch (err) {
   setError(err.response?.data?.message || "Admin login failed");
  }
  setLoading(false);
 };

 return (
  <div className="vh-100 d-flex" style={{ background: "linear-gradient(135deg, #8b0000 0%, #1a1a1a 50%, #0a0a0a 100%)", overflow: "hidden" }}>
   {/* Left Panel - Admin Features */}
   <div className="col-lg-7 d-none d-lg-flex flex-column justify-content-center p-5 position-relative overflow-hidden">
    <div className="position-absolute w-100 h-100 top-0 start-0" style={{ 
     background: "radial-gradient(circle at 30% 30%, rgba(139, 0, 0, 0.2) 0%, transparent 50%), radial-gradient(circle at 70% 70%, rgba(212, 175, 55, 0.1) 0%, transparent 50%)",
     zIndex: 1
    }}></div>
    
    <div className="position-relative" style={{ zIndex: 2 }}>
     {/* Admin Branding */}
     <div className="mb-5">
      <div className="d-flex align-items-center mb-4">
       <div className="me-4">
        <img src="https://i.postimg.cc/Kv8cXJ90/Create-a-sleek-modern-logo-icon-representing-a-Digital-Document-Vault-The-logo-should-visually-con.png" alt="Sigma Vault Logo" style={{ width: "140px", height: "96.2px", objectFit: "contain", filter: "drop-shadow(0 4px 8px rgba(139, 0, 0, 0.5))" }} />
       </div>
       <div>
        <h1 className="text-white fw-bold mb-1" style={{ fontSize: "3rem", letterSpacing: "3px" }}>
         ADMIN <span className="sigma-text-gold">CONTROL</span>
        </h1>
        <p className="text-white-50 fs-5 mb-0">Enterprise Administration Portal</p>
       </div>
      </div>
     </div>

     {/* Admin Features */}
     <div className="mb-5">
      <h2 className="text-white fw-bold mb-4" style={{ fontSize: "2.5rem" }}>
       Complete <span className="sigma-text-gold">System Control</span>
      </h2>
      <p className="text-white-50 fs-4 lh-base mb-5">
       Advanced administrative dashboard with comprehensive user management, system monitoring, 
       security controls, and enterprise-grade analytics for complete organizational oversight.
      </p>
     </div>

     {/* Admin Feature Grid */}
     <div className="row g-4 mb-5">
      <div className="col-md-6">
       <div className="d-flex align-items-start p-4 rounded-4" style={{ background: "rgba(139, 0, 0, 0.2)", backdropFilter: "blur(10px)", border: "1px solid rgba(212, 175, 55, 0.3)" }}>
        <div className="me-4">
         <div className="d-flex align-items-center justify-content-center" style={{ 
          width: "60px", 
          height: "60px", 
          background: "linear-gradient(135deg, var(--sigma-red), var(--sigma-gold))",
          borderRadius: "15px"
         }}>
          <i className="fas fa-users-cog fa-2x text-white"></i>
         </div>
        </div>
        <div>
         <h4 className="sigma-text-gold fw-bold mb-2">User Management</h4>
         <p className="text-white-50 mb-0 small">Complete control over user accounts, permissions, and access levels</p>
        </div>
       </div>
      </div>
      
      <div className="col-md-6">
       <div className="d-flex align-items-start p-4 rounded-4" style={{ background: "rgba(139, 0, 0, 0.2)", backdropFilter: "blur(10px)", border: "1px solid rgba(212, 175, 55, 0.3)" }}>
        <div className="me-4">
         <div className="d-flex align-items-center justify-content-center" style={{ 
          width: "60px", 
          height: "60px", 
          background: "linear-gradient(135deg, var(--sigma-red), var(--sigma-gold))",
          borderRadius: "15px"
         }}>
          <i className="fas fa-server fa-2x text-white"></i>
         </div>
        </div>
        <div>
         <h4 className="sigma-text-gold fw-bold mb-2">System Monitoring</h4>
         <p className="text-white-50 mb-0 small">Real-time system health, performance metrics, and security alerts</p>
        </div>
       </div>
      </div>
      
      <div className="col-md-6">
       <div className="d-flex align-items-start p-4 rounded-4" style={{ background: "rgba(139, 0, 0, 0.2)", backdropFilter: "blur(10px)", border: "1px solid rgba(212, 175, 55, 0.3)" }}>
        <div className="me-4">
         <div className="d-flex align-items-center justify-content-center" style={{ 
          width: "60px", 
          height: "60px", 
          background: "linear-gradient(135deg, var(--sigma-red), var(--sigma-gold))",
          borderRadius: "15px"
         }}>
          <i className="fas fa-shield-virus fa-2x text-white"></i>
         </div>
        </div>
        <div>
         <h4 className="sigma-text-gold fw-bold mb-2">Security Center</h4>
         <p className="text-white-50 mb-0 small">Advanced threat detection and security policy management</p>
        </div>
       </div>
      </div>
      
      <div className="col-md-6">
       <div className="d-flex align-items-start p-4 rounded-4" style={{ background: "rgba(139, 0, 0, 0.2)", backdropFilter: "blur(10px)", border: "1px solid rgba(212, 175, 55, 0.3)" }}>
        <div className="me-4">
         <div className="d-flex align-items-center justify-content-center" style={{ 
          width: "60px", 
          height: "60px", 
          background: "linear-gradient(135deg, var(--sigma-red), var(--sigma-gold))",
          borderRadius: "15px"
         }}>
          <i className="fas fa-chart-pie fa-2x text-white"></i>
         </div>
        </div>
        <div>
         <h4 className="sigma-text-gold fw-bold mb-2">Advanced Analytics</h4>
         <p className="text-white-50 mb-0 small">Comprehensive reporting and business intelligence dashboard</p>
        </div>
       </div>
      </div>
     </div>

    </div>
   </div>

   {/* Right Panel - Admin Login Form */}
   <div className="col-lg-5 d-flex align-items-center justify-content-center p-4" style={{ background: "rgba(10, 10, 10, 0.95)", backdropFilter: "blur(20px)" }}>
    <div className="w-100" style={{ maxWidth: "450px" }}>
     {/* Header */}
     <div className="text-center mb-5">
      <div className="mb-4">
       <img src="https://i.postimg.cc/Kv8cXJ90/Create-a-sleek-modern-logo-icon-representing-a-Digital-Document-Vault-The-logo-should-visually-con.png" alt="Sigma Vault Logo" style={{ width: "120px", height: "96.2px", objectFit: "contain", filter: "drop-shadow(0 4px 8px rgba(139, 0, 0, 0.5))" }} />
      </div>
      <h2 className="sigma-text-gold fw-bold mb-2" style={{ fontSize: "2.2rem", letterSpacing: "1px" }}>ADMIN ACCESS</h2>
      <p className="text-white-50 fs-5">Authorized Personnel Only</p>
      <div className="d-flex align-items-center justify-content-center mt-3">
       <div className="bg-danger rounded-pill px-3 py-1 d-flex align-items-center">
        <i className="fas fa-exclamation-triangle text-white me-2"></i>
        <span className="text-white small fw-semibold">RESTRICTED ACCESS</span>
       </div>
      </div>
     </div>

     {/* Admin Login Form */}
     <div className="sigma-card p-5 position-relative overflow-hidden" style={{ border: "2px solid var(--sigma-red)", background: "rgba(45, 45, 45, 0.9)" }}>
      <div className="position-absolute top-0 start-0 w-100" style={{ height: "3px", background: "linear-gradient(90deg, var(--sigma-red), var(--sigma-gold))" }}></div>
      
      {error && (
       <div className="sigma-alert-danger p-4 mb-4 text-center rounded-3 d-flex align-items-center">
        <i className="fas fa-ban me-3 fa-lg"></i>
        <span>{error}</span>
       </div>
      )}
      
      <form onSubmit={handleLogin}>
       <div className="mb-4">
        <label className="form-label sigma-text-gold fw-bold mb-3 d-flex align-items-center">
         <i className="fas fa-id-badge me-2"></i>
         Administrator Email
        </label>
        <input
         type="email"
         name="email"
         className="form-control sigma-input"
         placeholder="Enter admin email address"
         value={formData.email}
         onChange={handleChange}
         required
         style={{ padding: "18px 24px", fontSize: "16px", borderRadius: "12px" }}
        />
       </div>
       
       <div className="mb-4">
        <label className="form-label sigma-text-gold fw-bold mb-3 d-flex align-items-center">
         <i className="fas fa-key me-2"></i>
         Administrator Password
        </label>
        <div className="position-relative">
         <input
          type={showPassword ? "text" : "password"}
          name="password"
          className="form-control sigma-input"
          placeholder="Enter admin password"
          value={formData.password}
          onChange={handleChange}
          required
          style={{ padding: "18px 24px", paddingRight: "60px", fontSize: "16px", borderRadius: "12px" }}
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
       
       <div className="mb-4">
        <div className="d-flex align-items-center p-3 rounded-3" style={{ background: "rgba(139, 0, 0, 0.2)", border: "1px solid rgba(212, 175, 55, 0.3)" }}>
         <i className="fas fa-info-circle sigma-text-gold me-3"></i>
         <div>
          <div className="text-white small fw-semibold">Security Notice</div>
          <div className="text-white-50 small">All admin activities are logged and monitored</div>
         </div>
        </div>
       </div>
       
       <button 
        type="submit" 
        className="btn w-100 mb-4 position-relative overflow-hidden"
        disabled={loading}
        style={{ 
         padding: "18px", 
         fontSize: "16px", 
         fontWeight: "700", 
         letterSpacing: "2px", 
         borderRadius: "12px",
         background: "linear-gradient(135deg, var(--sigma-red), var(--sigma-gold))",
         border: "none",
         color: "white"
        }}
       >
        {loading ? (
         <div className="d-flex align-items-center justify-content-center">
          <div className="spinner-border spinner-border-sm me-3" role="status"></div>
          VERIFYING CREDENTIALS...
         </div>
        ) : (
         <div className="d-flex align-items-center justify-content-center">
          <i className="fas fa-unlock-alt me-3"></i>
          ADMIN LOGIN
         </div>
        )}
       </button>
      </form>
      
      {/* Quick Admin Access */}
      <div className="text-center mb-4">
       <div className="d-flex align-items-center mb-3">
        <hr className="flex-grow-1" style={{ borderColor: "var(--sigma-steel)" }} />
        <span className="px-3 sigma-text-gold fw-semibold small">DEMO ADMIN</span>
        <hr className="flex-grow-1" style={{ borderColor: "var(--sigma-steel)" }} />
       </div>
       <button 
        className="btn w-100 d-flex align-items-center justify-content-center"
        onClick={() => setFormData({ email: 'admin@docvault.com', password: 'admin123' })}
        disabled={loading}
        style={{ 
         padding: "14px", 
         fontSize: "14px",
         background: "rgba(139, 0, 0, 0.3)",
         border: "1px solid var(--sigma-red)",
         color: "var(--sigma-gold)",
         borderRadius: "10px"
        }}
       >
        <i className="fas fa-crown me-2"></i>
        Load Demo Admin Credentials
       </button>
      </div>
      
      {/* Footer Links */}
      <div className="text-center">
       <div className="d-flex justify-content-center gap-4 mb-3">
        <Link to="/login" className="text-white-50 text-decoration-none small d-flex align-items-center">
         <i className="fas fa-arrow-left me-2"></i>User Login
        </Link>
        <Link to="/admin/help" className="text-white-50 text-decoration-none small d-flex align-items-center">
         <i className="fas fa-life-ring me-2"></i>Admin Support
        </Link>
       </div>
      </div>
     </div>
    </div>
   </div>
  </div>
 );
}

export default AdminLogin;