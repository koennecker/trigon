// ephe-store.js — IndexedDB persistence for .se3 ephemeris files.
//
// Files are keyed by name (sepl_18.se3, seplm06.se3, ...). The name
// carries the format, so entries from any other ephemeris format can
// never be read back as data; pruneEpheStore() deletes such stale
// entries (and the old Cache API store) so they do not linger.

import { isDesktop, epheGetDesktop, ephePutDesktop } from './desktop.js';

const DB_NAME = 'swisseph-ephe';
const STORE = 'files';
const OLD_CACHE = 'swisseph-ephe-v1';

let dbPromise = null;
function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => { req.result.createObjectStore(STORE); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
    });
  }
  return dbPromise;
}

// Returns the stored ArrayBuffer, or null on miss. Rejects when IndexedDB
// itself is unavailable (e.g. blocked storage in a sandboxed iframe).
export async function epheGet(name) {
  if (isDesktop()) return epheGetDesktop(name);
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(name);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error || new Error('IndexedDB read failed'));
  });
}

export async function ephePut(name, buffer) {
  if (isDesktop()) return ephePutDesktop(name, buffer);
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(buffer, name);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('IndexedDB write failed'));
    tx.onabort = () => reject(tx.error || new Error('IndexedDB write aborted'));
  });
}

// Delete every stored entry that is not a .se3 ephemeris file, plus the
// old Cache API store if it still exists. Best-effort: never throws.
// On desktop the ephe directory is left alone: the Rust side only ever
// reads .se3 names, so other files there are inert.
export async function pruneEpheStore(onStatus) {
  if (isDesktop()) return;
  try {
    const db = await openDb();
    const removed = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      let n = 0;
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) return;
        if (!/\.se3$/.test(String(cursor.key))) { cursor.delete(); n++; }
        cursor.continue();
      };
      tx.oncomplete = () => resolve(n);
      tx.onerror = () => reject(tx.error || new Error('IndexedDB prune failed'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB prune aborted'));
    });
    if (removed && onStatus)
      onStatus(`removed ${removed} stale ephemeris file(s) from local database`);
  } catch (e) { /* best-effort only */ }
  try {
    if ('caches' in window) await caches.delete(OLD_CACHE);
  } catch (e) { /* best-effort only */ }
}
