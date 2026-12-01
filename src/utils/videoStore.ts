const DB_NAME = 'cs2smoke_media_db';
const STORE_NAME = 'videos';
const DB_VERSION = 1;

interface StoredVideoRecord {
  id: string;
  blob: Blob;
  name: string;
  createdAt: number;
}

function openVideoDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

/**
 * Saves a user-selected video file in IndexedDB and returns a durable `idb://<id>` reference.
 * Falls back to an in-memory object URL if IndexedDB is unavailable.
 */
export async function saveLocalVideo(file: File): Promise<string> {
  const id = `video-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  try {
    const db = await openVideoDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const record: StoredVideoRecord = {
        id,
        blob: file,
        name: file.name,
        createdAt: Date.now(),
      };
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to store video'));
    });
    db.close();
    return `idb://${id}`;
  } catch {
    return URL.createObjectURL(file);
  }
}

/**
 * Resolves an `idb://<id>` reference into a playable Object URL.
 * Caller is responsible for revoking the returned Object URL on cleanup.
 */
export async function loadLocalVideoUrl(ref: string): Promise<string | null> {
  const id = ref.replace(/^idb:\/\//, '').trim();
  if (!id) return null;
  try {
    const db = await openVideoDb();
    const record = await new Promise<StoredVideoRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result as StoredVideoRecord | undefined);
      req.onerror = () => reject(req.error ?? new Error('Failed to read video'));
    });
    db.close();
    return record?.blob ? URL.createObjectURL(record.blob) : null;
  } catch {
    return null;
  }
}
