import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api";
import { ROLES } from "../utils/roles";

function DemoLogin() {
 const navigate = useNavigate();
 const [busy, setBusy] = useState("");
 const [error, setError] = useState("");

 const enter = async (key) => {
  setBusy(key);
  setError("");
  try {
   const { email, password, path } = ROLES[key];
   const response = await login({ email, password });
   localStorage.setItem("token", response.data.token);
   localStorage.setItem("user", JSON.stringify(response.data));
   navigate(path);
  } catch (err) {
   setError(err.response?.data?.message || "Sign-in failed. Reload the page and try again.");
   setBusy("");
  }
 };

 return (
  <main className="demo-login">
   <div className="demo-login-intro">
    <span className="vault-logo vault-logo-lg" aria-hidden="true" />
    <h1>Document Vault</h1>
    <p className="text-professional-muted">
     Store, find, download and delete documents, and see how the screens change for each of 12 roles. Pick a role to go in. No password is needed.
    </p>
   </div>
   {error && <div role="alert" className="alert-professional-danger mb-3">{error}</div>}
   <div className="demo-roles">
    {Object.entries(ROLES).map(([key, r]) => (
     <button key={key} type="button" className="demo-role" onClick={() => enter(key)} disabled={!!busy}>
      <i className={`fas ${r.icon}`} aria-hidden="true"></i>
      <span>
       <strong>{r.name}</strong>
       <span className="text-professional-muted">{busy === key ? "Opening..." : r.about}</span>
      </span>
     </button>
    ))}
   </div>
  </main>
 );
}

export default DemoLogin;
