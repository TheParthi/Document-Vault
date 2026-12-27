// Small shared pieces for the demo screens.
import React, { useCallback, useEffect, useRef, useState } from "react";
import { storageProblem } from "./demoBackend";

export const say = (error) => (error.status ? error.message : storageProblem(error));

export function save(blob, name) {
 const url = URL.createObjectURL(blob);
 const link = document.createElement("a");
 link.href = url;
 link.download = name;
 link.click();
 setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Loads data, runs actions, and reports what happened in words.
export function useVault(load) {
 const [data, setData] = useState(null);
 const [note, setNote] = useState(null);
 const [busy, setBusy] = useState(false);
 const loader = useRef(load);
 loader.current = load;
 const refresh = useCallback(async () => {
  try {
   setData(await loader.current());
  } catch (error) {
   setNote({ bad: true, text: say(error) });
  }
 }, []);
 useEffect(() => {
  refresh();
  window.addEventListener("vault-changed", refresh);
  return () => window.removeEventListener("vault-changed", refresh);
 }, [refresh]);
 const run = async (action, done) => {
  setBusy(true);
  setNote(null);
  try {
   const result = await action();
   if (done) setNote({ text: done });
   window.dispatchEvent(new Event("vault-changed"));
   return result === undefined ? true : result;
  } catch (error) {
   setNote({ bad: true, text: say(error) });
   return false;
  } finally {
   setBusy(false);
  }
 };
 return { data, run, busy, note };
}

export const Note = ({ note }) => (
 <div aria-live="polite">{note && <p className={`demo-note ${note.bad ? "bad" : ""}`}><i className={`fas ${note.bad ? "fa-circle-exclamation" : "fa-circle-check"} me-2`} aria-hidden="true"></i>{note.text}</p>}</div>
);

export const Panel = ({ title, children, note, wide }) => (
 <section className={wide ? "col-12" : "col-lg-6"}>
  <div className="professional-card p-4 h-100">
   <h2 className="h5 fw-bold mb-3">{title}</h2>
   <Note note={note} />
   {children}
  </div>
 </section>
);

export const Field = ({ label, as: As = "input", children, ...props }) => (
 <label className="demo-field">{label}<As className="form-control input-professional" {...props}>{children}</As></label>
);

export const Button = ({ main, danger, children, ...props }) => (
 <button type="button" className={`btn ${danger ? "btn-outline-danger" : main ? "btn-professional-primary" : "btn-professional-secondary"}`} {...props}>{children}</button>
);

export const Muted = ({ children }) => <p className="text-professional-muted mb-2">{children}</p>;

// Reads a form, runs the action, and clears the form if it worked.
export const submit = (action) => async (event) => {
 event.preventDefault();
 const form = event.currentTarget;
 if ((await action(Object.fromEntries(new FormData(form)))) !== false) form.reset();
};

export function Dialog({ title, onClose, children }) {
 const box = useRef(null);
 useEffect(() => {
  const dialog = box.current;
  if (!dialog.open) dialog.showModal();
 }, []);
 return (
  <dialog ref={box} className="demo-dialog" onClose={onClose} aria-label={title}>
   <div className="d-flex align-items-start gap-2 mb-3">
    <h2 className="h4 fw-bold mb-0 flex-grow-1 text-break">{title}</h2>
    <button type="button" className="vault-icon-button" onClick={() => box.current.close()} aria-label="Close"><i className="fas fa-xmark" aria-hidden="true"></i></button>
   </div>
   {children}
  </dialog>
 );
}
