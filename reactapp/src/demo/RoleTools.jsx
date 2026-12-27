// The working tools behind each role's buttons in the original dashboards.
import React, { useState } from "react";
import * as vault from "./vault";
import { formatBytes } from "../utils/dashboardApi";
import { ROLES } from "../utils/roles";
import { Button, Field, Muted, Panel, save, submit, useVault } from "./bits";

const day = (iso) => (iso ? new Date(iso).toLocaleDateString() : "never");

const CheckList = ({ checks }) => (
 <ul className="demo-list">
  {checks.map((c) => (
   <li key={c.name}><strong><i className={`fas ${c.ok ? "fa-circle-check" : "fa-triangle-exclamation"} me-2`} aria-hidden="true"></i>{c.ok ? "Pass" : "Look at this"}: {c.name}</strong><small>{c.detail}</small></li>
  ))}
 </ul>
);

// ---------- vaults (vault owner) and projects (collaborator) ----------

function Space({ space, people, run, busy, onOpen }) {
 const [person, setPerson] = useState("");
 const kind = space.type;
 return (
  <li>
   <details>
    <summary><strong>{space.name}</strong><small>{kind === "vault" ? "Vault" : "Project"}, {space.people.length} {space.people.length === 1 ? "member" : "members"}, {space.documents.length} {space.documents.length === 1 ? "document" : "documents"}{space.status === "locked" && ", locked"}</small></summary>
    {space.description && <p className="mt-2">{space.description}</p>}
    <h3 className="h6 fw-bold mt-3">Documents</h3>
    {space.documents.length === 0 && <Muted>None yet. Open one of your documents and choose this {kind} under "Vault or project", or upload one here.</Muted>}
    <ul className="demo-list">{space.documents.map((d) => <li key={d.id} className="demo-item"><span>{d.title}<small>{d.ownerName}</small></span><Button onClick={() => onOpen(d.id)} aria-label={`Open ${d.title}`}>Open</Button></li>)}</ul>
    {space.status === "open" && vault.can(JSON.parse(localStorage.getItem("user")).role, "upload") && (
     <form className="demo-row" onSubmit={submit((f) => run(() => vault.uploadDocument({ ...f, spaceId: space.id }), "Uploaded and shared with the members."))}>
      <Field label="Title" name="title" required maxLength={120} />
      <Field label="File" name="file" type="file" required accept=".pdf,.docx,.txt,.jpg,.jpeg,.png" />
      <Button type="submit" disabled={busy}>Upload</Button>
     </form>
    )}
    <h3 className="h6 fw-bold mt-3">Members</h3>
    <ul className="demo-list">{space.people.map((p) => <li key={p.id} className="demo-item"><span>{p.name}{p.owner && " (owner)"}</span>{space.mine && !p.owner && <Button disabled={busy} onClick={() => run(() => vault.removeMember(space.id, p.id), `${p.name} can no longer open these documents.`)}>Remove</Button>}</li>)}</ul>
    {space.mine && (
     <>
      <div className="demo-row">
       <Field label="Invite" as="select" value={person} onChange={(e) => setPerson(e.target.value)}>
        <option value="">Choose a person</option>
        {people.filter((p) => !space.members.includes(p.id)).map((p) => <option key={p.id} value={p.id}>{p.name}, {p.email}</option>)}
       </Field>
       <Button disabled={busy || !person} onClick={async () => { if (await run(() => vault.addMember(space.id, person), "Invited. They will see it when they sign in at this browser.")) setPerson(""); }}>Invite</Button>
      </div>
      <h3 className="h6 fw-bold mt-3">Settings</h3>
      <form key={space.name + space.description + space.status} onSubmit={(e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); run(() => vault.saveSpace({ ...f, id: space.id }), "Saved."); }}>
       <Field label="Name" name="name" defaultValue={space.name} required maxLength={80} />
       <Field label="Description" name="description" defaultValue={space.description} maxLength={300} />
       <Field label="New documents" name="status" as="select" defaultValue={space.status}><option value="open">Members can add documents</option><option value="locked">Locked, no new documents</option></Field>
       <div className="demo-row">
        <Button type="submit" disabled={busy}>Save</Button>
        <Button disabled={busy || !space.documents.length} onClick={() => run(async () => save(await vault.exportSpace(space.id), `${space.name.replace(/[^\w -]/g, "_")}.zip`), "Exported as a ZIP. The files inside are not encrypted.")}>Export as ZIP</Button>
        <Button danger disabled={busy} onClick={() => window.confirm(`Delete the ${kind} "${space.name}"? Its documents stay with their owners.`) && run(() => vault.deleteSpace(space.id), "Deleted.")}>Delete</Button>
       </div>
      </form>
     </>
    )}
   </details>
  </li>
 );
}

export function Spaces({ role, onOpen }) {
 const { data, run, busy, note } = useVault(async () => ({ spaces: await vault.listSpaces(), people: await vault.listPeople() }));
 const makes = [vault.can(role, "vault") && "vault", vault.can(role, "project") && "project"].filter(Boolean);
 if (!data || (!data.spaces.length && !makes.length)) return null;
 return (
  <Panel title="Vaults and projects" note={note} wide>
   {makes.length > 0 && (
    <form className="demo-row" onSubmit={submit((f) => run(() => vault.saveSpace(f), `Created the ${f.type}.`))}>
     <Field label="Name" name="name" required maxLength={80} />
     {makes.length > 1 ? <Field label="Kind" name="type" as="select">{makes.map((m) => <option key={m}>{m}</option>)}</Field> : <input type="hidden" name="type" value={makes[0]} />}
     <Button main type="submit" disabled={busy}>Create {makes.length > 1 ? "" : makes[0]}</Button>
    </form>
   )}
   {!data.spaces.length && <Muted>None yet.</Muted>}
   <ul className="demo-list">{data.spaces.map((s) => <Space key={s.id} space={s} people={data.people} run={run} busy={busy} onOpen={onOpen} />)}</ul>
  </Panel>
 );
}

// ---------- checks (scan, integrity, access) ----------

export function Checks() {
 const { run, busy, note } = useVault(async () => null);
 const [checks, setChecks] = useState(null);
 const check = async (area) => { const result = await run(() => vault.runChecks(area)); if (result) setChecks(result); };
 return (
  <Panel title="Checks" note={note}>
   <Muted>These look at the files and records in this browser. They do not scan for viruses.</Muted>
   <div className="demo-row">
    <Button main disabled={busy} onClick={() => check("all")}>Run all checks</Button>
    <Button disabled={busy} onClick={() => check("integrity")}>File integrity</Button>
    <Button disabled={busy} onClick={() => check("access")}>Access</Button>
    <Button disabled={busy} onClick={() => check("review")}>Reviews</Button>
   </div>
   {checks && <CheckList checks={checks} />}
  </Panel>
 );
}

// ---------- security manager ----------

export function Security() {
 const { data, run, busy, note } = useVault(vault.getSecurity);
 if (!data) return null;
 return (
  <>
   <Panel title="Sign-ins, last 24 hours" note={note}>
    <dl className="demo-stats three mb-3">
     <div><dt>Signed in</dt><dd>{data.signedIn}</dd></div>
     <div><dt>Failed</dt><dd>{data.failed}</dd></div>
     <div><dt>Blocked</dt><dd>{data.blocked}</dd></div>
    </dl>
    <Muted>{data.lastCheck ? `Last check: ${data.lastCheck.passed} of ${data.lastCheck.total} passed, ${new Date(data.lastCheck.at).toLocaleString()}.` : "No checks have been run yet."}</Muted>
    <form onSubmit={(e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); run(() => vault.setSignInRules(f), "Saved. This applies to the next sign-in."); }}>
     <div className="demo-row">
      <Field label="Wrong passwords allowed" name="attempts" type="number" min={1} max={20} defaultValue={data.rules.attempts} required />
      <Field label="Then wait (minutes)" name="minutes" type="number" min={1} max={1440} defaultValue={data.rules.minutes} required />
      <Button type="submit" disabled={busy}>Save</Button>
     </div>
    </form>
   </Panel>
   <Panel title="Security events">
    <ul className="demo-list demo-scroll" tabIndex={0} aria-label="Security events">{data.events.map((a) => <li key={a.id}><strong>{a.action}</strong><small>{a.user}, {a.target}, {new Date(a.timestamp).toLocaleTimeString()}</small></li>)}</ul>
    <div className="demo-row"><Button disabled={busy} onClick={() => run(async () => save(await vault.activityCsv(), "document-vault-activity.csv"))}>Export the full log (CSV)</Button></div>
   </Panel>
  </>
 );
}

// ---------- compliance officer and auditor ----------

export function Standards({ role }) {
 const { data, run, busy, note } = useVault(vault.listStandards);
 if (!data) return null;
 const edit = vault.can(role, "standards");
 return (
  <Panel title="House rules" note={note}>
   <Muted>Example rules for this demo, not an official standard.</Muted>
   <ul className="demo-list">
    {data.map((s) => (
     <li key={s.id}>
      <details>
       <summary><strong>{s.name}</strong><small>{s.state}. Last review: {day(s.lastReview)}{s.next && `, next: ${day(s.next)}`}</small></summary>
       <p className="mt-2">{s.description}</p>
       {edit && (
        <form key={s.name + s.intervalDays + s.description} onSubmit={(e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); run(() => vault.saveStandard({ ...f, id: s.id }), "Saved."); }}>
         <Field label="Name" name="name" defaultValue={s.name} required maxLength={80} />
         <Field label="Description" name="description" defaultValue={s.description} maxLength={300} />
         <Field label="Review every (days)" name="intervalDays" type="number" min={1} max={3650} defaultValue={s.intervalDays} required />
         <div className="demo-row"><Button type="submit" disabled={busy}>Save</Button><Button disabled={busy} onClick={() => run(() => vault.saveStandard({ ...s, reviewed: true }), "Marked as reviewed today.")}>Reviewed today</Button></div>
        </form>
       )}
      </details>
     </li>
    ))}
   </ul>
   {edit && (
    <form className="demo-row" onSubmit={submit((f) => run(() => vault.saveStandard(f), "Added."))}>
     <Field label="New rule" name="name" required maxLength={80} />
     <Field label="Review every (days)" name="intervalDays" type="number" min={1} max={3650} defaultValue={90} required />
     <Button type="submit" disabled={busy}>Add</Button>
    </form>
   )}
  </Panel>
 );
}

export function Reminders() {
 const { data, run, busy, note } = useVault(vault.listReminders);
 if (!data) return null;
 return (
  <Panel title="Planned reviews" note={note}>
   <Muted>A reminder appears at the top of this page from its date on. Nothing is emailed.</Muted>
   <form className="demo-row" onSubmit={submit((f) => run(() => vault.addReminder(f), "Planned."))}>
    <Field label="What to review" name="title" required maxLength={120} />
    <Field label="Date" name="due" type="date" required />
    <Button type="submit" disabled={busy}>Plan</Button>
   </form>
   {!data.length && <Muted>Nothing planned.</Muted>}
   <ul className="demo-list">{data.map((r) => <li key={r.id} className="demo-item"><span><strong>{r.title}</strong><small>{r.late ? "Due since " : "Due "}{day(`${r.due}T00:00`)}</small></span><Button disabled={busy} onClick={() => run(() => vault.finishReminder(r.id), "Done.")} aria-label={`Finish ${r.title}`}>Done</Button></li>)}</ul>
  </Panel>
 );
}

export function Audits() {
 const { data, run, busy, note } = useVault(vault.listAudits);
 if (!data) return null;
 return (
  <Panel title="Audits" note={note} wide>
   <form className="demo-row" onSubmit={submit((f) => run(() => vault.startAudit(f), "Started. The checks have been run and any problems added as findings."))}>
    <Field label="Audit name" name="title" required maxLength={80} />
    <Field label="Area" name="area" as="select"><option value="all">Everything</option><option value="integrity">File integrity</option><option value="access">Access</option><option value="review">Reviews</option></Field>
    <Button main type="submit" disabled={busy}>Start audit</Button>
    <Button disabled={busy} onClick={() => run(async () => save(await vault.complianceReport(), "document-vault-report.csv"), "Report downloaded.")}>Export report (CSV)</Button>
   </form>
   {!data.length && <Muted>No audits yet.</Muted>}
   <ul className="demo-list">
    {data.map((a) => (
     <li key={a.id}>
      <details>
       <summary><strong>{a.title}</strong><small>{a.status === "open" ? "Open" : `Closed ${day(a.closedAt)}`}, {a.findings.length} {a.findings.length === 1 ? "finding" : "findings"}, started by {a.by} on {day(a.createdAt)}</small></summary>
       <h3 className="h6 fw-bold mt-3">Findings</h3>
       {!a.findings.length && <Muted>None.</Muted>}
       <ul className="demo-list">{a.findings.map((f, i) => <li key={i}>{f.severity}: {f.text}<small>{f.by}</small></li>)}</ul>
       {a.status === "open" && (
        <form className="demo-row" onSubmit={submit((f) => run(() => vault.addFinding(a.id, f), "Finding added."))}>
         <Field label="Add a finding" name="text" required maxLength={300} />
         <Field label="Severity" name="severity" as="select"><option>Low</option><option>Medium</option><option>High</option></Field>
         <Button type="submit" disabled={busy}>Add</Button>
         <Button disabled={busy} onClick={() => run(() => vault.closeAudit(a.id), "Audit closed.")}>Close audit</Button>
        </form>
       )}
       <h3 className="h6 fw-bold mt-3">Checks at the start</h3>
       <CheckList checks={a.checks} />
      </details>
     </li>
    ))}
   </ul>
  </Panel>
 );
}

// ---------- system administrator ----------

export function Health() {
 const { data } = useVault(vault.getHealth);
 if (!data) return null;
 return (
  <Panel title="System">
   <ul className="demo-list">
    <li>Storage<small>{data.quota ? `${formatBytes(data.used)} used by this site, of about ${formatBytes(data.quota)} allowed` : "This browser does not say"}</small></li>
    <li>Database<small>Working. Read {data.documents} documents in {data.readMs} ms.</small></li>
    <li>Accounts by role<small>{Object.entries(data.roles).map(([r, n]) => `${ROLES[r]?.name || r}: ${n}`).join(", ")}</small></li>
   </ul>
  </Panel>
 );
}

// ---------- access requests and questions ----------

const STATUS = { open: "Waiting", granted: "Document shared", declined: "Declined", answered: "Answered" };

export function Requests() {
 const { data, run, busy, note } = useVault(vault.listMessages);
 if (!data) return null;
 return (
  <Panel title="Ask the vault managers" note={note}>
   <form onSubmit={submit((f) => run(() => vault.sendMessage(f.type, f.text), "Sent. Sign in as Admin in this browser to answer it."))}>
    <Field label="What do you need?" name="type" as="select"><option value="access">Access to a document</option><option value="question">Help with something</option></Field>
    <Field label="Message" name="text" required maxLength={300} />
    <Button main type="submit" disabled={busy}>Send</Button>
   </form>
   <ul className="demo-list mt-3">{data.map((m) => <li key={m.id}><strong>{STATUS[m.status]}</strong>: {m.text}{m.reply && <small>Reply: {m.reply}</small>}</li>)}</ul>
  </Panel>
 );
}

export function Inbox() {
 const { data, run, busy, note } = useVault(async () => ({ messages: await vault.listMessages(), docs: (await vault.listDocuments()).filter((d) => d.canShare && !d.everyone) }));
 if (!data) return null;
 const open = data.messages.filter((m) => m.status === "open");
 return (
  <Panel title="Requests" note={note}>
   {!open.length && <Muted>No requests are waiting. Viewers, guests, users and collaborators can send them.</Muted>}
   <ul className="demo-list">
    {open.map((m) => (
     <li key={m.id}>
      <strong>{m.type === "access" ? "Access" : "Question"}</strong> from {m.from}: {m.text}
      <form className="demo-row" onSubmit={(e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); run(() => vault.answerMessage(m.id, f), "Answered."); }}>
       <Field label="Reply" name="reply" maxLength={300} />
       <Field label="Share a document of yours" name="docId" as="select"><option value="">None</option>{data.docs.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}</Field>
       <Button type="submit" disabled={busy}>Answer</Button>
       <Button disabled={busy} onClick={() => run(() => vault.answerMessage(m.id, { decline: true }), "Declined.")}>Decline</Button>
      </form>
     </li>
    ))}
   </ul>
  </Panel>
 );
}
