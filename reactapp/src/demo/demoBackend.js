// Stands in for the Spring Boot API in the public demo.
// Documents and activity are kept in IndexedDB, in the visitor's own browser.
import { AxiosError } from 'axios';
import { ROLES } from '../utils/roles';

const DB = 'document-vault-demo';
const MAX_SIZE = 10 * 1024 * 1024;
// The same file types the real API accepts.
const TYPES = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  txt: 'text/plain',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
};

const USERS = Object.entries(ROLES).map(([role, r], i) => ({
  id: i + 1, role, email: r.email, firstName: r.name, lastName: '(demo)', createdAt: '2025-01-01T00:00:00Z',
}));

const SAMPLES = [
  ['Sample rental agreement', 'Legal', 'sample-rental-agreement.txt', 'This is a made-up rental agreement for the Document Vault demo.'],
  ['Sample monthly budget', 'Financial', 'sample-monthly-budget.txt', 'This is a made-up monthly budget for the Document Vault demo.'],
  ['Sample course certificate', 'Education', 'sample-course-certificate.txt', 'This is a made-up course certificate for the Document Vault demo.'],
];

const done = (request) => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

let opening;
function open() {
  opening = opening || new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      const documents = db.createObjectStore('documents', { keyPath: 'id', autoIncrement: true });
      db.createObjectStore('activity', { keyPath: 'id', autoIncrement: true });
      db.createObjectStore('removedUsers', { keyPath: 'id' });
      SAMPLES.forEach(([title, category, fileName, text]) => {
        const file = new Blob([`${text}\n`], { type: 'text/plain' });
        documents.add({ title, category, fileName, file, fileType: 'text/plain', fileSize: file.size, uploadDate: new Date().toISOString(), owner: 'Sample file' });
      });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return opening;
}

const store = async (name, mode = 'readonly') => (await open()).transaction(name, mode).objectStore(name);
const all = async (name) => done((await store(name)).getAll());

function currentUser() {
  try {
    return JSON.parse(localStorage.getItem('user')) || {};
  } catch {
    return {};
  }
}

async function log(action, target) {
  await done((await store('activity', 'readwrite')).add({ action, target, user: currentUser().email || 'demo', timestamp: new Date().toISOString() }));
}

const publicDoc = (d) => ({
  id: d.id, title: d.title, description: d.category, fileName: d.fileName, originalFileName: d.fileName,
  fileType: d.fileType, fileSize: d.fileSize, uploadDate: d.uploadDate, createdAt: d.uploadDate, ownerName: d.owner,
});

const isSameDay = (iso, day) => new Date(iso).toDateString() === day.toDateString();
const fail = (status, message) => ({ status, data: { message } });

async function documents() {
  return (await all('documents')).sort((a, b) => b.id - a.id);
}

async function users() {
  const removed = (await all('removedUsers')).map((u) => u.id);
  return USERS.filter((u) => !removed.includes(u.id));
}

async function handle(method, path, config) {
  const id = Number(path.match(/\/(\d+)$/)?.[1]);

  if (method === 'post' && path === '/auth/login') {
    const { email, password } = JSON.parse(config.data || '{}');
    const found = Object.values(ROLES).find((r) => r.email === email && r.password === password);
    const user = found && (await users()).find((u) => u.email === email);
    if (!user) return fail(400, 'That email and password do not match a demo role.');
    return { status: 200, data: { ...user, token: 'demo' } };
  }

  if (path === '/documents' && method === 'get') {
    return { status: 200, data: (await documents()).map(publicDoc) };
  }

  if (path === '/documents' && method === 'post') {
    const file = config.data.get('file');
    const extension = file.name.split('.').pop().toLowerCase();
    if (!TYPES[extension]) return fail(400, 'That file type is not allowed. Use PDF, DOCX, TXT, JPG or PNG.');
    if (file.size > MAX_SIZE) return fail(400, 'That file is larger than 10 MB.');
    const user = currentUser();
    const record = {
      title: config.data.get('title'), category: config.data.get('category'), fileName: file.name, file,
      fileType: TYPES[extension], fileSize: file.size, uploadDate: new Date().toISOString(), owner: user.firstName || 'Demo user',
    };
    const newId = await done((await store('documents', 'readwrite')).add(record));
    await log('Uploaded', record.title);
    return { status: 201, data: publicDoc({ ...record, id: newId }) };
  }

  if (path.startsWith('/documents/') && id) {
    const doc = await done((await store('documents')).get(id));
    if (!doc) return fail(404, 'That document is no longer in this browser.');
    if (method === 'get') {
      await log('Downloaded', doc.title);
      return { status: 200, data: doc.file };
    }
    if (method === 'delete') {
      await done((await store('documents', 'readwrite')).delete(id));
      await log('Deleted', doc.title);
      return { status: 200, data: { message: 'Deleted' } };
    }
  }

  if (path === '/users' && method === 'get') return { status: 200, data: await users() };

  if (path.startsWith('/users/') && method === 'delete' && id) {
    const user = USERS.find((u) => u.id === id);
    if (user && user.email === currentUser().email) return fail(400, 'You cannot delete the role you are signed in as.');
    await done((await store('removedUsers', 'readwrite')).put({ id }));
    if (user) await log('Removed user', user.email);
    return { status: 200, data: { message: 'Deleted' } };
  }

  if (path === '/dashboard/stats') {
    const docs = await documents();
    const activity = await all('activity');
    const today = new Date();
    return {
      status: 200,
      data: {
        totalDocuments: docs.length,
        totalUsers: (await users()).length,
        documentsToday: docs.filter((d) => isSameDay(d.uploadDate, today)).length,
        downloadsToday: activity.filter((a) => a.action === 'Downloaded' && isSameDay(a.timestamp, today)).length,
        totalStorage: docs.reduce((sum, d) => sum + d.fileSize, 0),
        recentDocuments: docs.slice(0, 5).map(publicDoc),
      },
    };
  }

  if (path === '/dashboard/analytics') {
    const docs = await documents();
    const documentsByType = {};
    docs.forEach((d) => { documentsByType[d.category] = (documentsByType[d.category] || 0) + 1; });
    const growthTrends = Array.from({ length: 7 }, (_, i) => {
      const day = new Date();
      day.setDate(day.getDate() - (6 - i));
      return { month: day.toLocaleDateString('en-GB', { weekday: 'short' }), documents: docs.filter((d) => isSameDay(d.uploadDate, day)).length };
    });
    return { status: 200, data: { documentsByType, growthTrends } };
  }

  if (path === '/dashboard/user-activity') {
    const activity = (await all('activity')).sort((a, b) => b.id - a.id);
    return { status: 200, data: { recentActivities: activity.slice(0, 20), totalActivities: activity.length } };
  }

  return fail(404, 'This part of the API is not in the demo.');
}

export async function demoAdapter(config) {
  const path = config.url.replace(/^.*\/demo-api/, '');
  let result;
  try {
    result = await handle(config.method.toLowerCase(), path, config);
  } catch (error) {
    result = fail(507, error?.name === 'QuotaExceededError'
      ? 'This browser has no space left for the file.'
      : 'This browser would not save or read the demo files. Private windows can block this.');
  }
  const response = { ...result, statusText: '', headers: {}, config, request: null };
  if (result.status >= 400) {
    throw new AxiosError(result.data.message, 'ERR_BAD_REQUEST', config, null, response);
  }
  return response;
}
