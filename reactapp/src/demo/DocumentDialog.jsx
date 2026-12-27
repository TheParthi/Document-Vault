import React, { useEffect, useState } from "react";
import * as vault from "./vault";
import { formatBytes } from "../utils/dashboardApi";
import { Button, Dialog, Field, Muted, Note, save, useVault } from "./bits";

function Preview({ doc }) {
 const [view, setView] = useState(null);
 const [error, setError] = useState("");
 useEffect(() => {
  let url;
  let gone = false;
  if (doc.fileType.includes("word")) return undefined;
  vault.openDocument(doc.id, "Viewed").then(async (blob) => {
   if (gone) return;
   if (doc.fileType === "text/plain") setView({ text: await blob.text() });
   else { url = URL.createObjectURL(blob); setView({ url }); }
  }).catch((e) => setError(e.message));
  return () => { gone = true; if (url) URL.revokeObjectURL(url); };
 }, [doc.id, doc.fileType]);
 if (doc.fileType.includes("word")) return <Muted>Word files cannot be shown here. Download it to read it.</Muted>;
 if (error) return <p role="alert" className="demo-note bad">{error}</p>;
 if (!view) return <Muted>Decrypting...</Muted>;
 if (view.text !== undefined) return <pre className="demo-preview" tabIndex={0}>{view.text}</pre>;
 if (doc.fileType === "application/pdf") return <iframe className="demo-preview" src={view.url} title={`Preview of ${doc.title}`} />;
 return <img className="demo-preview" src={view.url} alt={doc.title} />;
}

// View, download, edit, share, file and review one document.
function DocumentDialog({ id, onClose }) {
 const { data, run, busy, note } = useVault(async () => ({
  doc: await vault.getDocument(id), people: await vault.listPeople(), spaces: await vault.listSpaces(), history: await vault.documentHistory(id),
 }));
 const [person, setPerson] = useState("");
 const [space, setSpace] = useState("");
 const me = JSON.parse(localStorage.getItem("user") || "{}");
 if (!data) return <Dialog title="Document" onClose={onClose}><Note note={note} /></Dialog>;
 const { doc, people, spaces, history } = data;
 const mine = doc.ownerId === me.id;
 const inSpace = spaces.find((s) => s.id === doc.spaceId);
 const shared = people.filter((p) => doc.sharedWith.includes(p.id));

 return (
  <Dialog title={doc.title} onClose={onClose}>
   <Muted>{doc.description}, {formatBytes(doc.fileSize)}. Added by {doc.ownerName} on {new Date(doc.uploadDate).toLocaleDateString()}. {doc.reviewedAt ? `Reviewed on ${new Date(doc.reviewedAt).toLocaleDateString()}.` : "Not reviewed yet."}</Muted>
   <Note note={note} />
   {doc.canOpen ? <Preview doc={doc} /> : <p className="demo-note"><i className="fas fa-lock me-2" aria-hidden="true"></i>Encrypted. Only {doc.ownerName} and people it is shared with can open it.</p>}
   <div className="demo-row">
    {doc.canOpen && <Button main disabled={busy} onClick={() => run(async () => save(await vault.openDocument(id), doc.fileName), "Downloaded.")}>Download</Button>}
    {doc.canReview && <Button disabled={busy} onClick={() => run(() => vault.markReviewed(id), "Marked as reviewed.")}>Mark as reviewed</Button>}
   </div>

   {doc.canChange && (
    <form key={`${doc.title}${doc.description}`} className="demo-part" onSubmit={(e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); run(() => vault.editDocument(id, f), "Saved."); }}>
     <h3 className="h6 fw-bold">Edit</h3>
     <div className="demo-row">
      <Field label="Title" name="title" defaultValue={doc.title} required maxLength={120} />
      <Field label="Category" name="category" as="select" defaultValue={doc.description}>{vault.CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Field>
      <Button type="submit" disabled={busy}>Save</Button>
     </div>
    </form>
   )}

   {doc.canShare && (
    <div className="demo-part">
     <h3 className="h6 fw-bold">Who can open it</h3>
     <ul className="demo-list">
      <li>{doc.ownerName}{mine && " (you)"}</li>
      {doc.everyone && <li className="demo-item"><span>Every account in this browser</span>{doc.ownerId > 0 && <Button disabled={busy} onClick={() => run(() => vault.unshareDocument(id, "everyone"), "No longer shared with everyone.")}>Stop</Button>}</li>}
      {shared.map((p) => <li key={p.id} className="demo-item"><span>{p.name}<small>{p.email}</small></span>{mine && <Button disabled={busy} onClick={() => run(() => vault.unshareDocument(id, p.id), `Stopped sharing with ${p.name}.`)}>Stop</Button>}</li>)}
     </ul>
     <div className="demo-row">
      <Field label="Share with" as="select" value={person} onChange={(e) => setPerson(e.target.value)}>
       <option value="">Choose a person</option>
       {!doc.everyone && <option value="everyone">Every account in this browser</option>}
       {people.filter((p) => !doc.sharedWith.includes(p.id)).map((p) => <option key={p.id} value={p.id}>{p.name}, {p.email}</option>)}
      </Field>
      <Button disabled={busy || !person} onClick={async () => { if (await run(() => vault.shareDocument(id, person), "Shared.")) setPerson(""); }}>Share</Button>
     </div>
    </div>
   )}

   {(mine || inSpace?.mine) && (spaces.length > 0 || doc.spaceId > 0) && (
    <div className="demo-part">
     <h3 className="h6 fw-bold">Vault or project</h3>
     {doc.spaceId > 0 && <p>In {inSpace?.name || "a space you have left"}.</p>}
     <div className="demo-row">
      {mine && <Field label="Put it in" as="select" value={space} onChange={(e) => setSpace(e.target.value)}>
       <option value="">Choose one</option>
       {spaces.filter((s) => s.id !== doc.spaceId).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </Field>}
      {mine && <Button disabled={busy || !space} onClick={async () => { if (await run(() => vault.moveToSpace(id, space), "Added. Its members can now open this document.")) setSpace(""); }}>Add</Button>}
      {doc.spaceId > 0 && <Button disabled={busy} onClick={() => run(() => vault.leaveSpace(id), "Taken out.")}>Take out</Button>}
     </div>
    </div>
   )}

   {history.length > 0 && (
    <details className="demo-part">
     <summary>History ({history.length})</summary>
     <ul className="demo-list">{history.slice(0, 20).map((h) => <li key={h.id}>{h.action}<small>{h.user}, {new Date(h.timestamp).toLocaleString()}</small></li>)}</ul>
    </details>
   )}
  </Dialog>
 );
}

export default DocumentDialog;
