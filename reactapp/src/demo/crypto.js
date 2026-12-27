// Web Crypto helpers. Nothing here is home-made: PBKDF2, AES-GCM, RSA-OAEP and SHA-256 come from the browser.
const subtle = window.crypto.subtle;
const ITERATIONS = 600000;
const random = (n) => crypto.getRandomValues(new Uint8Array(n));

async function passwordKey(password, salt, iterations) {
  const base = await subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

const importPrivate = (bytes) => subtle.importKey('pkcs8', bytes, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt']);

async function lockPrivate(bytes, password) {
  const salt = random(16);
  const iv = random(12);
  const data = await subtle.encrypt({ name: 'AES-GCM', iv }, await passwordKey(password, salt, ITERATIONS), bytes);
  return { salt, iv, data, iterations: ITERATIONS };
}

// The password itself is never stored. A wrong one fails to open the private key.
async function openPrivate(locked, password) {
  try {
    return await subtle.decrypt({ name: 'AES-GCM', iv: locked.iv }, await passwordKey(password, locked.salt, locked.iterations), locked.data);
  } catch {
    return null;
  }
}

export async function newAccountKeys(password) {
  const pair = await subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']);
  return {
    publicKey: await subtle.exportKey('spki', pair.publicKey),
    locked: await lockPrivate(await subtle.exportKey('pkcs8', pair.privateKey), password),
  };
}

export async function unlock(locked, password) {
  const bytes = await openPrivate(locked, password);
  return bytes && importPrivate(bytes);
}

export async function relock(locked, oldPassword, newPassword) {
  const bytes = await openPrivate(locked, oldPassword);
  return bytes && lockPrivate(bytes, newPassword);
}

export const newFileKey = () => random(32).buffer;

export async function encryptFile(rawKey, bytes) {
  const iv = random(12);
  const key = await subtle.importKey('raw', rawKey, 'AES-GCM', false, ['encrypt']);
  return { iv, data: await subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes) };
}

export async function decryptFile(rawKey, { iv, data }) {
  const key = await subtle.importKey('raw', rawKey, 'AES-GCM', false, ['decrypt']);
  return subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
}

export async function wrapFor(publicKey, rawKey) {
  const key = await subtle.importKey('spki', publicKey, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
  return subtle.encrypt({ name: 'RSA-OAEP' }, key, rawKey);
}

export const unwrapWith = (privateKey, wrapped) => subtle.decrypt({ name: 'RSA-OAEP' }, privateKey, wrapped);

export const sha256 = async (bytes) => Array.from(new Uint8Array(await subtle.digest('SHA-256', bytes)), (b) => b.toString(16).padStart(2, '0')).join('');
