// The demo's data layer: accounts, encrypted files, shared spaces, audits and activity,
// all in this browser's IndexedDB. Every function checks the signed-in role itself,
// so a hidden button is never the only thing in the way.
import { ROLES } from '../utils/roles';
import { decryptFile, encryptFile, newAccountKeys, newFileKey, relock, sha256, unlock, unwrapWith, wrapFor } from './crypto';
import { makeZip } from './zip';

const DB = 'document-vault';
const OLD_DB = 'document-vault-demo';
const MAX_SIZE = 10 * 1024 * 1024;
const DAY = 86400000;
const TYPES = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  txt: 'text/plain',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
};
export const CATEGORIES = ['Personal', 'Business', 'Legal', 'Financial', 'Medical', 'Education', 'Other'];

const MANAGERS = ['ADMIN', 'SYSTEM_ADMINISTRATOR', 'VAULT_OWNER', 'DOCUMENT_ADMINISTRATOR'];
const RULES = {
  upload: [...MANAGERS, 'USER', 'COLLABORATOR'],
  seeAll: [...MANAGERS, 'SECURITY_MANAGER', 'COMPLIANCE_OFFICER', 'EXTERNAL_AUDITOR'],
  seeTotals: [...MANAGERS, 'SECURITY_MANAGER', 'COMPLIANCE_OFFICER', 'EXTERNAL_AUDITOR', 'BUSINESS_MANAGER'],
  changeAny: MANAGERS,
  users: ['ADMIN', 'SYSTEM_ADMINISTRATOR', 'VAULT_OWNER', 'DOCUMENT_ADMINISTRATOR'],
  removeUsers: ['ADMIN', 'SYSTEM_ADMINISTRATOR'],
  vault: ['VAULT_OWNER', 'ADMIN'],
  project: ['COLLABORATOR', 'ADMIN'],
  check: ['ADMIN', 'SYSTEM_ADMINISTRATOR', 'VAULT_OWNER', 'SECURITY_MANAGER', 'COMPLIANCE_OFFICER', 'EXTERNAL_AUDITOR'],
  audit: ['ADMIN', 'COMPLIANCE_OFFICER', 'EXTERNAL_AUDITOR'],
  standards: ['ADMIN', 'COMPLIANCE_OFFICER'],
  review: ['ADMIN', 'COMPLIANCE_OFFICER'],
  signInRules: ['ADMIN', 'SECURITY_MANAGER'],
  inbox: MANAGERS,
};
export const can = (role, rule) => RULES[rule].includes(role);

export class VaultError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const stop = (status, message) => { throw new VaultError(status, message); };

// ---------- storage ----------

const done = (request) => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

const SAMPLES = [
  ['Sample rental agreement', 'Legal', 'sample-rental-agreement.txt', 'This is a made-up rental agreement for the Document Vault demo.'],
  ['Sample monthly budget', 'Financial', 'sample-monthly-budget.txt', 'This is a made-up monthly budget for the Document Vault demo.'],
  ['Sample course certificate', 'Education', 'sample-course-certificate.txt', 'This is a made-up course certificate for the Document Vault demo.'],
];
const STANDARDS = [
  ['Yearly document review', 'Every document is looked at by the compliance officer once a year.', 365],
  ['File integrity check', 'Stored files are compared with their fingerprints.', 30],
  ['Access review', 'Someone checks who can open what.', 90],
];

async function sealed(fields, bytes, owner, forEveryone) {
  const key = newFileKey();
  const box = await encryptFile(key, bytes);
  return {
    uploadDate: new Date().toISOString(), fileSize: bytes.byteLength, spaceId: 0, reviewedAt: null, downloads: 0, ...fields, ...box,
    hash: await sha256(box.data),
    ownerId: owner?.id || 0, owner: owner ? fullName(owner) : 'Sample file', ownerEmail: owner?.email || '',
    keys: owner ? { [owner.id]: await wrapFor(owner.publicKey, key) } : {}, via: owner ? { [owner.id]: 'owner' } : {},
    openKey: forEveryone ? key : null,
  };
}

// Files from the first version of this demo were not encrypted. Bring them in, then remove that copy.
async function oldFiles() {
  if (!indexedDB.databases || !(await indexedDB.databases()).some((d) => d.name === OLD_DB)) return [];
  const old = await done(indexedDB.open(OLD_DB));
  const rows = old.objectStoreNames.contains('documents') ? await done(old.transaction('documents').objectStore('documents').getAll()) : [];
  old.close();
  return Promise.all(rows.filter((d) => d.owner !== 'Sample file').map(async (d) => [{ title: d.title, category: d.category, fileName: d.fileName, fileType: d.fileType, uploadDate: d.uploadDate }, await d.file.arrayBuffer()]));
}

let opening;
function open() {
  opening = opening || (async () => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      ['accounts', 'documents', 'activity', 'spaces', 'audits', 'standards', 'reminders', 'messages'].forEach((name) => db.createObjectStore(name, { keyPath: 'id', autoIncrement: true }));
      db.createObjectStore('state');
      const accounts = request.transaction.objectStore('accounts');
      accounts.createIndex('email', 'email', { unique: true });
      Object.entries(ROLES).forEach(([role, r]) => accounts.add({ role, email: r.email, firstName: r.name, lastName: '(sample)', sample: true, createdAt: new Date().toISOString() }));
      const standards = request.transaction.objectStore('standards');
      STANDARDS.forEach(([name, description, intervalDays]) => standards.add({ name, description, intervalDays, lastReview: null }));
    };
    const db = await done(request);
    db.onversionchange = () => { db.close(); opening = undefined; };
    const seeded = await done(db.transaction('state').objectStore('state').get('seeded'));
    if (!seeded) {
      const old = await oldFiles();
      const rows = await Promise.all([
        ...SAMPLES.map(([title, category, fileName, text]) => sealed({ title, category, fileName, fileType: 'text/plain' }, new TextEncoder().encode(`${text}\n`).buffer, null, true)),
        ...old.map(([fields, bytes]) => sealed(fields, bytes, null, true)),
      ]);
      // Two tabs can get here together; only the first one may add the samples.
      await new Promise((resolve, reject) => {
        const tx = db.transaction(['state', 'documents'], 'readwrite');
        const flag = tx.objectStore('state').get('seeded');
        flag.onsuccess = () => {
          if (flag.result) return;
          tx.objectStore('state').put(true, 'seeded');
          rows.forEach((row) => tx.objectStore('documents').add(row));
        };
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
      });
      indexedDB.deleteDatabase(OLD_DB);
    }
    return db;
  })();
  opening.catch(() => { opening = undefined; });
  return opening;
}

const store = async (name, mode = 'readonly') => (await open()).transaction(name, mode).objectStore(name);
const all = async (name) => done((await store(name)).getAll());
const get = async (name, id) => done((await store(name)).get(id));
const add = async (name, value) => done((await store(name, 'readwrite')).add(value));
const put = async (name, value) => done((await store(name, 'readwrite')).put(value));
const remove = async (name, id) => done((await store(name, 'readwrite')).delete(id));
const getState = async (key) => done((await store('state')).get(key));
const setState = async (key, value) => done((await store('state', 'readwrite')).put(value, key));

// ---------- who is signed in ----------

const fullName = (a) => `${a.firstName} ${a.lastName}`.trim();
const publicUser = (a) => ({ id: a.id, email: a.email, firstName: a.firstName, lastName: a.lastName, role: a.role, company: a.company || '', sample: !!a.sample, createdAt: a.createdAt });

async function session() {
  const s = await getState('session');
  const account = s && s.token === localStorage.getItem('token') && await get('accounts', s.accountId);
  if (!account) stop(401, 'Sign in again.');
  return { me: account, privateKey: s.privateKey };
}

async function need(rule) {
  const s = await session();
  if (!can(s.me.role, rule)) stop(403, `The ${ROLES[s.me.role].name.toLowerCase()} role is not allowed to do this.`);
  return s;
}

const log = (user, action, target, about = {}) => add('activity', { user, action, target, timestamp: new Date().toISOString(), ...about });

export const getSignInRules = async () => (await getState('signInRules')) || { attempts: 5, minutes: 1 };

export async function setSignInRules({ attempts, minutes }) {
  const { me } = await need('signInRules');
  const rules = { attempts: Number(attempts), minutes: Number(minutes) };
  if (!(rules.attempts >= 1 && rules.attempts <= 20 && rules.minutes >= 1 && rules.minutes <= 1440)) stop(400, 'Use 1 to 20 attempts and 1 to 1440 minutes.');
  await setState('signInRules', rules);
  await log(me.email, 'Changed sign-in rules', `${rules.attempts} attempts, ${rules.minutes} min`);
}

async function findAccount(email) {
  const wanted = String(email || '').trim().toLowerCase();
  return (await all('accounts')).find((a) => a.email.toLowerCase() === wanted);
}

// Sample accounts get their keys the first time someone needs them.
async function withKeys(account) {
  if (account.locked) return account;
  const ready = { ...account, ...(await newAccountKeys(ROLES[account.role].password)) };
  const current = await get('accounts', account.id);
  if (current?.locked) return current;
  await put('accounts', ready);
  return ready;
}

export async function signIn({ email, password }) {
  const typed = String(email || '').trim().toLowerCase();
  const { attempts, minutes } = await getSignInRules();
  const since = Date.now() - minutes * 60000;
  const recent = (await all('activity')).filter((a) => a.user === typed && new Date(a.timestamp) > since);
  const lastOk = recent.reduce((at, a, i) => (a.action === 'Signed in' ? i : at), -1);
  if (recent.slice(lastOk + 1).filter((a) => a.action === 'Failed sign-in').length >= attempts) {
    await log(typed, 'Blocked sign-in', 'Too many wrong passwords');
    stop(429, `Too many wrong passwords. Wait ${minutes} minute${minutes === 1 ? '' : 's'} and try again.`);
  }
  let account = await findAccount(typed);
  if (account) account = await withKeys(account);
  const privateKey = account && await unlock(account.locked, password);
  if (!privateKey) {
    await log(typed, 'Failed sign-in', 'Wrong email or password');
    stop(400, 'That email and password do not match an account in this browser.');
  }
  const token = crypto.randomUUID();
  await setState('session', { token, accountId: account.id, privateKey });
  await log(account.email, 'Signed in', fullName(account));
  return { ...publicUser(account), token };
}

export async function signUp({ name, email, password, role, company }) {
  const address = String(email || '').trim().toLowerCase();
  const [firstName, ...rest] = String(name || '').trim().split(/\s+/);
  if (!firstName) stop(400, 'Enter a name.');
  if (!/^[^\s@]+@[^\s@]+$/.test(address)) stop(400, 'Enter an email address, such as me@example.com. It can be made up.');
  if (String(password || '').length < 8) stop(400, 'Use at least 8 characters for the password.');
  if (await findAccount(address)) stop(400, 'Email is already in use!');
  const account = { firstName, lastName: rest.join(' '), email: address, company: String(company || '').trim(), role: ROLES[role] ? role : 'USER', createdAt: new Date().toISOString(), ...(await newAccountKeys(password)) };
  await add('accounts', account);
  await log(address, 'Created account', ROLES[account.role].name);
  return { message: 'User registered successfully!' };
}

export async function signOut() {
  await remove('state', 'session');
}

export async function changePassword(current, next) {
  const { me } = await session();
  if (me.sample) stop(400, 'Sample accounts keep their published password. Create your own account to choose one.');
  if (String(next).length < 8) stop(400, 'Use at least 8 characters for the new password.');
  const locked = await relock(me.locked, current, next);
  if (!locked) stop(400, 'The current password is not right.');
  await put('accounts', { ...me, locked });
  await log(me.email, 'Changed password', fullName(me));
}

export async function listUsers() {
  await need('users');
  return (await all('accounts')).map(publicUser);
}

// Names only, so people can be chosen when sharing.
export async function listPeople() {
  const { me } = await session();
  return (await all('accounts')).filter((a) => a.id !== me.id).map(({ id, firstName, lastName, email, role }) => ({ id, name: `${firstName} ${lastName}`.trim(), email, role }));
}

async function dropAccount(account) {
  const docs = await all('documents');
  for (const d of docs) {
    if (d.ownerId === account.id) await remove('documents', d.id);
    else if (d.keys[account.id]) { delete d.keys[account.id]; delete d.via[account.id]; await put('documents', d); }
  }
  for (const s of await all('spaces')) {
    if (s.ownerId === account.id) await dropSpace(s);
    else if (s.members.includes(account.id)) await put('spaces', { ...s, members: s.members.filter((m) => m !== account.id) });
  }
  await remove('accounts', account.id);
}

export async function removeUser(id) {
  const { me } = await need('removeUsers');
  const account = await get('accounts', id);
  if (!account) stop(404, 'That account is no longer here.');
  if (account.id === me.id) stop(400, 'You cannot delete the account you are signed in with.');
  if (account.role === 'ADMIN') stop(400, 'Admin accounts are protected.');
  await dropAccount(account);
  await log(me.email, 'Removed user', account.email);
}

export async function removeMyAccount() {
  const { me } = await session();
  if (me.sample) stop(400, 'This is a sample account. Use "Clear everything" to start again.');
  await dropAccount(me);
  await signOut();
}

export async function clearEverything() {
  (await open()).close();
  opening = undefined;
  await new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(DB);
    request.onsuccess = resolve;
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new VaultError(400, 'Close the other tabs of this site first, then try again.'));
  });
}

// ---------- documents ----------

const holdsKey = (d, me) => !!(d.openKey || d.keys[me.id]);
const mayChange = (d, me) => d.ownerId === me.id || can(me.role, 'changeAny');
const publicDoc = (d, me) => ({
  id: d.id, title: d.title, description: d.category, fileName: d.fileName, originalFileName: d.fileName, fileType: d.fileType, fileSize: d.fileSize,
  uploadDate: d.uploadDate, createdAt: d.uploadDate, ownerName: d.owner, ownerId: d.ownerId, spaceId: d.spaceId, reviewedAt: d.reviewedAt, reviewedBy: d.reviewedBy, downloads: d.downloads,
  everyone: !!d.openKey, sharedWith: Object.keys(d.keys).map(Number).filter((id) => id !== d.ownerId),
  canOpen: holdsKey(d, me), canChange: mayChange(d, me), canShare: holdsKey(d, me) && (d.ownerId === me.id || (!d.ownerId && can(me.role, 'changeAny'))), canReview: can(me.role, 'review'),
});

async function visibleTo(me) {
  return (await all('documents')).filter((d) => can(me.role, 'seeAll') || holdsKey(d, me)).sort((a, b) => b.id - a.id);
}

async function docFor(id, s) {
  const d = await get('documents', Number(id));
  if (!d || !(can(s.me.role, 'seeAll') || holdsKey(d, s.me))) stop(404, 'That document is not here, or it is not shared with you.');
  return d;
}

const rawKey = (d, { me, privateKey }) => (d.openKey ? Promise.resolve(d.openKey) : unwrapWith(privateKey, d.keys[me.id]));

async function contents(d, s) {
  if (!holdsKey(d, s.me)) stop(403, `Only ${d.owner} and people it is shared with can open this file.`);
  try {
    return await decryptFile(await rawKey(d, s), d);
  } catch {
    return stop(500, 'This file could not be decrypted. The stored copy has been damaged or changed.');
  }
}

async function giveKey(d, account, via, s) {
  const target = await withKeys(account);
  if (!d.keys[target.id]) d.keys[target.id] = await wrapFor(target.publicKey, await rawKey(d, s));
  if (d.via[target.id] !== 'owner' && d.via[target.id] !== 'direct') d.via[target.id] = via;
}

export async function listDocuments() {
  const { me } = await session();
  return (await visibleTo(me)).map((d) => publicDoc(d, me));
}

export async function getDocument(id) {
  const s = await session();
  return publicDoc(await docFor(id, s), s.me);
}

export async function uploadDocument({ title, category, file, spaceId }) {
  const s = await need('upload');
  const extension = file.name.split('.').pop().toLowerCase();
  if (!TYPES[extension]) stop(400, 'That file type is not allowed. Use PDF, DOCX, TXT, JPG or PNG.');
  if (file.size > MAX_SIZE) stop(400, 'That file is larger than 10 MB.');
  if (!String(title || '').trim()) stop(400, 'Give the document a title.');
  const row = await sealed({ title: title.trim(), category: category || 'Other', fileName: file.name, fileType: TYPES[extension] }, await file.arrayBuffer(), s.me, false);
  const id = await add('documents', row);
  await log(s.me.email, 'Uploaded', row.title, { docId: id });
  if (spaceId) await moveToSpace(id, spaceId);
  return getDocument(id);
}

export async function openDocument(id, purpose = 'Downloaded') {
  const s = await session();
  const d = await docFor(id, s);
  const bytes = await contents(d, s);
  if (purpose === 'Downloaded') await put('documents', { ...d, downloads: d.downloads + 1 });
  await log(s.me.email, purpose, d.title, { docId: d.id });
  return new Blob([bytes], { type: d.fileType });
}

export async function editDocument(id, { title, category }) {
  const s = await session();
  const d = await docFor(id, s);
  if (!mayChange(d, s.me)) stop(403, 'Only the owner or a document manager can change this.');
  if (!String(title || '').trim()) stop(400, 'Give the document a title.');
  await put('documents', { ...d, title: title.trim(), category: category || d.category });
  await log(s.me.email, 'Edited', title.trim(), { docId: d.id });
}

export async function deleteDocument(id) {
  const s = await session();
  const d = await docFor(id, s);
  if (!mayChange(d, s.me)) stop(403, 'Only the owner or a document manager can delete this.');
  await remove('documents', d.id);
  await log(s.me.email, 'Deleted', d.title, { docId: d.id });
}

export async function shareDocument(id, accountId) {
  const s = await session();
  const d = await docFor(id, s);
  if (!publicDoc(d, s.me).canShare) stop(403, 'Only the owner can share this document.');
  if (accountId === 'everyone') {
    d.openKey = await rawKey(d, s);
    await put('documents', d);
    await log(s.me.email, 'Shared with everyone', d.title, { docId: d.id });
    return;
  }
  const account = await get('accounts', Number(accountId));
  if (!account) stop(404, 'Choose a person to share with.');
  await giveKey(d, account, 'direct', s);
  if (d.via[account.id] !== 'owner') d.via[account.id] = 'direct';
  await put('documents', d);
  await log(s.me.email, 'Shared', `${d.title} with ${account.email}`, { docId: d.id });
}

export async function unshareDocument(id, accountId) {
  const s = await session();
  const d = await docFor(id, s);
  if (!publicDoc(d, s.me).canShare || !d.ownerId) stop(403, 'Only the owner can stop sharing this document.');
  // A new key, so an old copy of the previous one opens nothing.
  const bytes = await contents(d, s);
  const key = newFileKey();
  const keep = Object.keys(d.keys).map(Number).filter((k) => k !== accountId);
  const people = (await all('accounts')).filter((a) => keep.includes(a.id));
  Object.assign(d, await encryptFile(key, bytes));
  d.hash = await sha256(d.data);
  d.openKey = accountId === 'everyone' ? null : d.openKey && key;
  d.keys = {};
  for (const p of people) d.keys[p.id] = await wrapFor(p.publicKey, key);
  delete d.via[accountId];
  await put('documents', d);
  await log(s.me.email, 'Stopped sharing', d.title, { docId: d.id });
}

export async function documentHistory(id) {
  const s = await session();
  const d = await docFor(id, s);
  if (!mayChange(d, s.me) && !can(s.me.role, 'seeAll')) return [];
  return (await all('activity')).filter((a) => a.docId === d.id).reverse();
}

export async function markReviewed(id) {
  const s = await need('review');
  const d = await docFor(id, s);
  await put('documents', { ...d, reviewedAt: new Date().toISOString(), reviewedBy: s.me.email });
  await log(s.me.email, 'Reviewed', d.title, { docId: d.id });
}

// ---------- vaults and projects ----------

export async function listSpaces(type) {
  const { me } = await session();
  const [spaces, docs, accounts] = await Promise.all([all('spaces'), all('documents'), all('accounts')]);
  return spaces.filter((x) => (!type || x.type === type) && x.members.includes(me.id)).map((x) => ({
    ...x, mine: x.ownerId === me.id,
    people: accounts.filter((a) => x.members.includes(a.id)).map((a) => ({ id: a.id, name: fullName(a), owner: a.id === x.ownerId })),
    documents: docs.filter((d) => d.spaceId === x.id).map((d) => publicDoc(d, me)),
  }));
}

export async function saveSpace({ id, type, name, description, status }) {
  const title = String(name || '').trim();
  if (!title) stop(400, 'Give it a name.');
  if (!id) {
    const { me } = await need(type === 'vault' ? 'vault' : 'project');
    await add('spaces', { type: type === 'vault' ? 'vault' : 'project', name: title, description: description || '', status: 'open', ownerId: me.id, members: [me.id], createdAt: new Date().toISOString() });
    return log(me.email, type === 'vault' ? 'Created vault' : 'Created project', title);
  }
  const { me, space } = await mySpace(id);
  await put('spaces', { ...space, name: title, description: description || '', status: status === 'locked' ? 'locked' : 'open' });
  return log(me.email, 'Changed settings', title);
}

async function mySpace(id) {
  const s = await session();
  const space = await get('spaces', Number(id));
  if (!space || !space.members.includes(s.me.id)) stop(404, 'That space is not here, or you are not a member.');
  if (space.ownerId !== s.me.id) stop(403, 'Only the person who created it can do this.');
  return { ...s, space };
}

async function takeSpaceKeys(d, accountIds) {
  accountIds.forEach((id) => { if (d.via[id] === 'space') { delete d.keys[id]; delete d.via[id]; } });
}

async function dropSpace(space) {
  for (const d of (await all('documents')).filter((x) => x.spaceId === space.id)) {
    await takeSpaceKeys(d, space.members);
    await put('documents', { ...d, spaceId: 0 });
  }
  await remove('spaces', space.id);
}

export async function deleteSpace(id) {
  const { me, space } = await mySpace(id);
  await dropSpace(space);
  await log(me.email, 'Deleted', `${space.type} ${space.name}`);
}

export async function moveToSpace(docId, spaceId) {
  const s = await session();
  const d = await docFor(docId, s);
  if (d.ownerId !== s.me.id) stop(403, 'You can only add documents you uploaded.');
  const space = await get('spaces', Number(spaceId));
  if (!space || !space.members.includes(s.me.id)) stop(404, 'You are not a member of that space.');
  if (space.status === 'locked') stop(400, 'It is locked, so no documents can be added.');
  if (d.spaceId && d.spaceId !== space.id) await takeSpaceKeys(d, ((await get('spaces', d.spaceId)) || { members: [] }).members);
  for (const a of (await all('accounts')).filter((x) => space.members.includes(x.id))) await giveKey(d, a, 'space', s);
  await put('documents', { ...d, spaceId: space.id });
  await log(s.me.email, 'Added to', `${space.name}: ${d.title}`, { docId: d.id });
}

export async function leaveSpace(docId) {
  const s = await session();
  const d = await docFor(docId, s);
  const space = await get('spaces', d.spaceId);
  if (d.ownerId !== s.me.id && space?.ownerId !== s.me.id) stop(403, 'Only the document owner or the space owner can take it out.');
  if (space) await takeSpaceKeys(d, space.members);
  await put('documents', { ...d, spaceId: 0 });
  await log(s.me.email, 'Took out of', `${space?.name || 'space'}: ${d.title}`, { docId: d.id });
}

export async function addMember(spaceId, accountId) {
  const s = await mySpace(spaceId);
  const account = await get('accounts', Number(accountId));
  if (!account) stop(404, 'Choose a person to invite.');
  if (s.space.members.includes(account.id)) stop(400, 'They are already a member.');
  for (const d of (await all('documents')).filter((x) => x.spaceId === s.space.id && holdsKey(x, s.me))) {
    await giveKey(d, account, 'space', s);
    await put('documents', d);
  }
  await put('spaces', { ...s.space, members: [...s.space.members, account.id] });
  await log(s.me.email, 'Invited', `${account.email} to ${s.space.name}`);
}

export async function removeMember(spaceId, accountId) {
  const { me, space } = await mySpace(spaceId);
  if (accountId === me.id) stop(400, 'You created it, so you stay a member.');
  for (const d of (await all('documents')).filter((x) => x.spaceId === space.id)) {
    await takeSpaceKeys(d, [accountId]);
    await put('documents', d);
  }
  await put('spaces', { ...space, members: space.members.filter((m) => m !== accountId) });
  await log(me.email, 'Removed member', `${space.name}: account ${accountId}`);
}

export async function exportSpace(id) {
  const s = await mySpace(id);
  const docs = (await all('documents')).filter((d) => d.spaceId === s.space.id && holdsKey(d, s.me));
  if (!docs.length) stop(400, 'There are no documents to export yet.');
  const files = [];
  for (const d of docs) files.push({ name: d.fileName, bytes: await contents(d, s) });
  await log(s.me.email, 'Exported', `${s.space.name}, ${docs.length} documents`);
  return makeZip(files);
}

// ---------- checks, audits, standards, reminders ----------

const within = (a, ms) => Date.now() - new Date(a.timestamp) < ms;

export async function runChecks(area = 'all') {
  const { me } = await need('check');
  const [docs, accounts, activity] = await Promise.all([all('documents'), all('accounts'), all('activity')]);
  const names = (list) => list.slice(0, 5).map((d) => d.title).join(', ') + (list.length > 5 ? ` and ${list.length - 5} more` : '');
  const checks = [];
  const report = (group, name, bad, good) => { if (area === 'all' || area === group) checks.push({ group, name, ok: !bad, detail: bad || good }); };

  const damaged = [];
  for (const d of docs) if ((await sha256(d.data)) !== d.hash) damaged.push(d);
  report('integrity', 'Files match their fingerprints', damaged.length && `Changed since upload: ${names(damaged)}`, `${docs.length} of ${docs.length} match.`);
  const plain = docs.filter((d) => !d.iv || !d.data);
  report('integrity', 'Every file is encrypted', plain.length && names(plain), `${docs.length} files, AES-GCM.`);
  const open = docs.filter((d) => d.openKey);
  report('access', 'Nothing is shared with everyone', open.length && `Open to every account here: ${names(open)}`, 'Every file is limited to named people.');
  const samples = accounts.filter((a) => a.sample);
  report('access', 'No accounts with a published password', samples.length && `${samples.length} sample accounts can be used by anyone at this browser.`, 'All accounts have a private password.');
  const failed = activity.filter((a) => ['Failed sign-in', 'Blocked sign-in'].includes(a.action) && within(a, DAY));
  report('access', 'No failed sign-ins in 24 hours', failed.length && `${failed.length} failed or blocked: ${[...new Set(failed.map((a) => a.user))].slice(0, 5).join(', ')}`, 'None.');
  const late = docs.filter((d) => Date.now() - new Date(d.reviewedAt || d.uploadDate) > 365 * DAY);
  report('review', 'Documents reviewed in the last year', late.length && names(late), 'None are overdue. New documents have a year.');
  const waiting = docs.filter((d) => !d.reviewedAt);
  report('review', 'Every document has been reviewed once', waiting.length && `Waiting: ${names(waiting)}`, 'All reviewed.');

  await setState('lastCheck', { at: new Date().toISOString(), passed: checks.filter((c) => c.ok).length, total: checks.length, by: me.email });
  await log(me.email, 'Ran checks', `${checks.filter((c) => c.ok).length} of ${checks.length} passed`);
  return checks;
}

export async function listAudits() {
  await need('audit');
  return (await all('audits')).reverse();
}

export async function startAudit({ title, area }) {
  const { me } = await need('audit');
  if (!String(title || '').trim()) stop(400, 'Give the audit a name.');
  const checks = await runChecks(area);
  const findings = checks.filter((c) => !c.ok).map((c) => ({ text: `${c.detail} (rule: ${c.name.toLowerCase()})`, severity: c.group === 'integrity' ? 'High' : 'Medium', by: 'Automatic check', at: new Date().toISOString() }));
  await add('audits', { title: title.trim(), area, status: 'open', by: me.email, createdAt: new Date().toISOString(), checks, findings });
  await log(me.email, 'Started audit', title.trim());
}

async function auditFor(id) {
  const { me } = await need('audit');
  const audit = await get('audits', id);
  if (!audit) stop(404, 'That audit is no longer here.');
  if (audit.status !== 'open') stop(400, 'This audit is closed.');
  return { me, audit };
}

export async function addFinding(id, { text, severity }) {
  const { me, audit } = await auditFor(id);
  if (!String(text || '').trim()) stop(400, 'Write what you found.');
  await put('audits', { ...audit, findings: [...audit.findings, { text: text.trim(), severity, by: me.email, at: new Date().toISOString() }] });
  await log(me.email, 'Added finding', audit.title);
}

export async function closeAudit(id) {
  const { me, audit } = await auditFor(id);
  await put('audits', { ...audit, status: 'closed', closedAt: new Date().toISOString() });
  await log(me.email, 'Closed audit', audit.title);
}

export async function listStandards() {
  await need('audit');
  return (await all('standards')).map((x) => {
    const next = x.lastReview && new Date(new Date(x.lastReview).getTime() + x.intervalDays * DAY);
    return { ...x, next: next && next.toISOString(), state: !next ? 'Not reviewed yet' : next < new Date() ? 'Overdue' : 'Up to date' };
  });
}

export async function saveStandard({ id, name, description, intervalDays, reviewed }) {
  const { me } = await need('standards');
  const days = Number(intervalDays);
  if (!String(name || '').trim() || !(days >= 1 && days <= 3650)) stop(400, 'Enter a name and a number of days from 1 to 3650.');
  const old = id ? await get('standards', id) : { lastReview: null };
  await put('standards', { ...old, name: name.trim(), description: description || '', intervalDays: days, lastReview: reviewed ? new Date().toISOString() : old.lastReview });
  await log(me.email, reviewed ? 'Reviewed standard' : 'Saved standard', name.trim());
}

export async function listReminders() {
  const { me } = await session();
  return (await all('reminders')).filter((r) => r.accountId === me.id && !r.done).sort((a, b) => a.due.localeCompare(b.due)).map((r) => ({ ...r, late: r.due <= new Date().toLocaleDateString('en-CA') }));
}

export async function addReminder({ title, due }) {
  const { me } = await session();
  if (!String(title || '').trim() || !due) stop(400, 'Enter what to review and a date.');
  await add('reminders', { accountId: me.id, title: title.trim(), due, done: false });
  await log(me.email, 'Scheduled review', `${title.trim()} on ${due}`);
}

export async function finishReminder(id) {
  const { me } = await session();
  const reminder = await get('reminders', id);
  if (!reminder || reminder.accountId !== me.id) stop(404, 'That reminder is no longer here.');
  await put('reminders', { ...reminder, done: true });
  await log(me.email, 'Finished review', reminder.title);
}

// ---------- requests to the people who manage the vault ----------

export async function sendMessage(type, text) {
  const { me } = await session();
  if (!String(text || '').trim()) stop(400, 'Write a message first.');
  await add('messages', { type, accountId: me.id, from: me.email, text: text.trim(), status: 'open', at: new Date().toISOString() });
  await log(me.email, type === 'access' ? 'Asked for access' : 'Asked a question', text.trim().slice(0, 60));
}

export async function listMessages() {
  const { me } = await session();
  return (await all('messages')).filter((m) => m.accountId === me.id || can(me.role, 'inbox')).reverse().map((m) => ({ ...m, mine: m.accountId === me.id }));
}

export async function answerMessage(id, { reply, docId, decline }) {
  const s = await need('inbox');
  const message = await get('messages', id);
  if (!message || message.status !== 'open') stop(400, 'That request has already been answered.');
  if (docId) await shareDocument(docId, message.accountId);
  else if (!decline && !String(reply || '').trim()) stop(400, 'Write a reply, or choose a document to share.');
  await put('messages', { ...message, status: docId ? 'granted' : decline ? 'declined' : 'answered', reply: String(reply || '').trim(), answeredBy: s.me.email });
  await log(s.me.email, docId ? 'Granted access' : decline ? 'Declined request' : 'Answered', message.from);
}

// ---------- numbers and reports ----------

const sameDay = (iso, day) => new Date(iso).toDateString() === day.toDateString();

export async function listActivity() {
  const { me } = await session();
  const everything = (await all('activity')).reverse();
  if (can(me.role, 'seeTotals')) return everything;
  const mine = new Set((await all('documents')).filter((d) => d.ownerId === me.id).map((d) => d.id));
  return everything.filter((a) => a.user === me.email || mine.has(a.docId));
}

async function countable() {
  const { me } = await session();
  return { me, docs: can(me.role, 'seeTotals') ? (await all('documents')).sort((a, b) => b.id - a.id) : await visibleTo(me) };
}

export async function getStats() {
  const { me, docs } = await countable();
  const today = new Date();
  const seen = docs.filter((d) => can(me.role, 'seeAll') || holdsKey(d, me));
  return {
    totalDocuments: docs.length,
    totalUsers: (await all('accounts')).length,
    documentsToday: docs.filter((d) => sameDay(d.uploadDate, today)).length,
    documentsThisWeek: docs.filter((d) => Date.now() - new Date(d.uploadDate) < 7 * DAY).length,
    downloadsToday: (await listActivity()).filter((a) => a.action === 'Downloaded' && sameDay(a.timestamp, today)).length,
    totalStorage: docs.reduce((n, d) => n + d.fileSize, 0),
    recentDocuments: seen.slice(0, 5).map((d) => publicDoc(d, me)),
  };
}

export async function getAnalytics() {
  const { docs } = await countable();
  const documentsByType = {};
  docs.forEach((d) => { documentsByType[d.category] = (documentsByType[d.category] || 0) + 1; });
  const growthTrends = Array.from({ length: 7 }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - i));
    return { month: day.toLocaleDateString('en-GB', { weekday: 'short' }), documents: docs.filter((d) => sameDay(d.uploadDate, day)).length };
  });
  return { documentsByType, growthTrends };
}

export async function getSecurity() {
  await need('check');
  const day = (await all('activity')).filter((a) => within(a, DAY)).reverse();
  const count = (action) => day.filter((a) => a.action === action).length;
  return {
    signedIn: count('Signed in'), failed: count('Failed sign-in'), blocked: count('Blocked sign-in'),
    events: day.filter((a) => /sign-in|Signed in|password|Shared|user|rules/i.test(a.action)).slice(0, 15),
    lastCheck: await getState('lastCheck'), rules: await getSignInRules(),
  };
}

export async function getHealth() {
  await need('removeUsers');
  const started = performance.now();
  const [docs, accounts] = await Promise.all([all('documents'), all('accounts')]);
  const readMs = Math.round(performance.now() - started);
  const space = (await navigator.storage?.estimate?.()) || {};
  const roles = {};
  accounts.forEach((a) => { roles[a.role] = (roles[a.role] || 0) + 1; });
  return { readMs, used: space.usage, quota: space.quota, documents: docs.length, roles };
}

const cell = (v) => {
  const text = String(v ?? '');
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
};
const csv = (rows) => new Blob([`\ufeff${rows.map((r) => r.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' });

export async function activityCsv() {
  await need('check');
  return csv([['Time', 'Account', 'Action', 'About'], ...(await listActivity()).map((a) => [a.timestamp, a.user, a.action, a.target])]);
}

export async function complianceReport() {
  const { me } = await need('audit');
  const checks = await runChecks();
  const [standards, audits, docs] = [await listStandards(), await listAudits(), await all('documents')];
  await log(me.email, 'Exported report', 'Compliance report');
  return csv([
    ['Document Vault demo report', new Date().toISOString(), `Made by ${me.email}`, 'Student project. Not a certificate of compliance.'],
    [], ['Check', 'Result', 'Detail'], ...checks.map((c) => [c.name, c.ok ? 'Pass' : 'Look at this', c.detail]),
    [], ['Standard', 'State', 'Last review', 'Every (days)'], ...standards.map((x) => [x.name, x.state, x.lastReview || '', x.intervalDays]),
    [], ['Audit', 'Status', 'Finding', 'Severity', 'Found by'], ...audits.flatMap((a) => (a.findings.length ? a.findings : [{ text: 'No findings' }]).map((f) => [a.title, a.status, f.text, f.severity || '', f.by || ''])),
    [], ['Document', 'Category', 'Owner', 'Uploaded', 'Last review'], ...docs.map((d) => [d.title, d.category, d.owner, d.uploadDate, d.reviewedAt || 'Never']),
  ]);
}
