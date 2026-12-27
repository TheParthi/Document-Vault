import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { login, signup } from "../api";
import { ROLES } from "../utils/roles";
import { Field } from "./bits";

export async function enterAccount(credentials) {
 const { data } = await login(credentials);
 localStorage.setItem("token", data.token);
 localStorage.setItem("user", JSON.stringify(data));
 return ROLES[data.role].path;
}

function DemoLogin() {
 const navigate = useNavigate();
 const creating = useLocation().pathname === "/register";
 const [busy, setBusy] = useState("");
 const [error, setError] = useState("");

 const go = async (name, work) => {
  setBusy(name);
  setError("");
  try {
   navigate(await work());
  } catch (err) {
   setError(err.response?.data?.message || err.message || "That did not work. Reload the page and try again.");
   setBusy("");
  }
 };

 const onSubmit = (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.currentTarget));
  if (creating && f.password !== f.again) return setError("The two passwords are not the same.");
  return go("form", async () => {
   if (creating) await signup(f);
   return enterAccount(f);
  });
 };

 return (
  <main className="demo-login">
   <div className="demo-login-intro">
    <span className="vault-logo vault-logo-lg" aria-hidden="true" />
    <h1>Document Vault</h1>
    <p className="text-professional-muted">Store, share, review and audit documents. Files are encrypted in your browser, and what you can do depends on your role.</p>
   </div>
   <div className="demo-login-columns">
    <form key={creating ? "new" : "old"} className="professional-card p-4" onSubmit={onSubmit}>
     <h2 className="h4 fw-bold mb-3">{creating ? "Create an account" : "Sign in"}</h2>
     {error && <p role="alert" className="demo-note bad">{error}</p>}
     {creating && <Field label="Name (can be made up)" name="name" required maxLength={60} autoComplete="off" />}
     <Field label="Email (can be made up)" name="email" type="email" required maxLength={120} autoComplete="username" />
     {creating && <Field label="Role" name="role" as="select" defaultValue="USER">{Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.name}</option>)}</Field>}
     {creating && <Field label="Company (optional)" name="company" maxLength={80} autoComplete="off" />}
     <Field label={creating ? "Password, at least 8 characters" : "Password"} name="password" type="password" required minLength={creating ? 8 : undefined} autoComplete={creating ? "new-password" : "current-password"} />
     {creating && <Field label="Password again" name="again" type="password" required autoComplete="new-password" />}
     <button type="submit" className="btn btn-professional-primary w-100 mt-2" disabled={!!busy}>{busy === "form" ? "Please wait..." : creating ? "Create account and sign in" : "Sign in"}</button>
     <p className="text-professional-muted mt-3 mb-0">
      {creating ? "Do not reuse a real password. " : "The account exists only in this browser. "}
      A forgotten password cannot be reset, because no server has a copy.
     </p>
     <Link className="demo-link" to={creating ? "/login" : "/register"} onClick={() => setError("")}>{creating ? "I already have an account" : "Create an account"}</Link>
    </form>
    <section>
     <h2 className="h4 fw-bold">Or use a sample account</h2>
     <p className="text-professional-muted">One click, no typing. Their passwords are published in the source code, so anyone at this browser can use them.</p>
     <div className="demo-roles">
      {Object.entries(ROLES).map(([key, r]) => (
       <button key={key} type="button" className="demo-role" onClick={() => go(key, () => enterAccount(r))} disabled={!!busy}>
        <i className={`fas ${r.icon}`} aria-hidden="true"></i>
        <span><strong>{r.name}</strong><span className="text-professional-muted">{busy === key ? "Opening..." : r.about}</span></span>
       </button>
      ))}
     </div>
    </section>
   </div>
  </main>
 );
}

export default DemoLogin;
