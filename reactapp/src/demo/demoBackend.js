// Answers the app's API requests in this browser. The rules live in vault.js.
import { AxiosError } from 'axios';
import * as vault from './vault';

const ok = (data, status = 200) => ({ status, data });

async function handle(method, path, config) {
  const id = Number(path.match(/\/(\d+)$/)?.[1]);
  const body = () => JSON.parse(config.data || '{}');

  switch (`${method} ${path.replace(/\/\d+$/, '/:id')}`) {
    case 'post /auth/login': return ok(await vault.signIn(body()));
    case 'post /auth/signup': return ok(await vault.signUp(body()));
    case 'get /documents': return ok(await vault.listDocuments());
    case 'post /documents': return ok(await vault.uploadDocument({ title: config.data.get('title'), category: config.data.get('category'), file: config.data.get('file') }), 201);
    case 'get /documents/:id': return ok(await vault.openDocument(id));
    case 'delete /documents/:id': await vault.deleteDocument(id); return ok({ message: 'Deleted' });
    case 'get /users': return ok(await vault.listUsers());
    case 'delete /users/:id': await vault.removeUser(id); return ok({ message: 'Deleted' });
    case 'get /dashboard/stats': return ok(await vault.getStats());
    case 'get /dashboard/analytics': return ok(await vault.getAnalytics());
    case 'get /dashboard/user-activity': {
      const activity = await vault.listActivity();
      return ok({ recentActivities: activity.slice(0, 20), totalActivities: activity.length });
    }
    default: return { status: 404, data: { message: 'This part of the API is not in the demo.' } };
  }
}

export async function demoAdapter(config) {
  const path = config.url.replace(/^.*\/demo-api/, '');
  let result;
  try {
    result = await handle(config.method.toLowerCase(), path, config);
  } catch (error) {
    result = { status: error.status || 507, data: { message: error.status ? error.message : storageProblem(error) } };
  }
  const response = { ...result, statusText: '', headers: {}, config, request: null };
  if (result.status >= 400) throw new AxiosError(result.data.message, 'ERR_BAD_REQUEST', config, null, response);
  return response;
}

export const storageProblem = (error) => (error?.name === 'QuotaExceededError'
  ? 'This browser has no space left for the file.'
  : 'This browser would not save or read the vault. Private windows can block this.');
