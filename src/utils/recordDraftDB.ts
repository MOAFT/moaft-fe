const DB_NAME = "moaft-record-drafts";
const STORE_NAME = "drafts";

export type StoredDraft<T = unknown> = {
  id: string;
  updatedAt: string;
  data: T;
};

function openDraftDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveRecordDraft<T>(
  draft: StoredDraft<T>,
): Promise<void> {
  const db = await openDraftDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(draft);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };

    transaction.onabort = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

export async function getRecordDraft<T>(
  id: string,
): Promise<StoredDraft<T> | null> {
  const db = await openDraftDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get(id);

    request.onsuccess = () => {
      db.close();
      resolve((request.result as StoredDraft<T> | undefined) ?? null);
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}