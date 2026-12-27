import React from "react";
import { useNavigate } from "react-router-dom";
import * as vault from "./vault";
import { Button, Field, Muted, Note, submit, useVault } from "./bits";
import { ROLES } from "../utils/roles";

function AccountSettings() {
 const navigate = useNavigate();
 const { run, busy, note } = useVault(async () => null);
 const me = JSON.parse(localStorage.getItem("user") || "{}");
 const leave = async (action, question) => {
  if (!window.confirm(question)) return;
  if (await run(action)) {
   localStorage.removeItem("token");
   localStorage.removeItem("user");
   navigate("/login");
  }
 };
 return (
  <>
   <section className="professional-card p-4 mt-4">
    <h2 className="h5 fw-bold mb-3">Account</h2>
    <Muted>{me.firstName} {me.lastName}, {me.email}. Role: {ROLES[me.role]?.name}.</Muted>
    <Note note={note} />
    {me.sample ? <Muted>This is a sample account, so its password is fixed.</Muted> : (
     <form onSubmit={submit((f) => run(() => vault.changePassword(f.current, f.next), "Password changed."))}>
      <Field label="Current password" name="current" type="password" required autoComplete="current-password" />
      <Field label="New password, at least 8 characters" name="next" type="password" required minLength={8} autoComplete="new-password" />
      <Button type="submit" disabled={busy}>Change password</Button>
     </form>
    )}
   </section>
   <section className="professional-card p-4 mt-4">
    <h2 className="h5 fw-bold mb-3">Data in this browser</h2>
    <Muted>Accounts and files are kept only here. They cannot be recovered after this.</Muted>
    <div className="demo-row">
     {!me.sample && <Button danger disabled={busy} onClick={() => leave(vault.removeMyAccount, "Delete your account and every document you uploaded?")}>Delete my account</Button>}
     <Button danger disabled={busy} onClick={() => leave(vault.clearEverything, "Delete every account, document and record of this demo in this browser?")}>Clear everything</Button>
    </div>
   </section>
  </>
 );
}

export default AccountSettings;
