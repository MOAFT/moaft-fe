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

type DraftData = Record<string, unknown>;

// Legacy drafts stored a single screen's data at the root.
function withDraftSections(data: DraftData): DraftData {
  const { draftTitle, method, workSummary, aiMaterials, resultInputMode,
    resultText, resultUrl, resultFiles, recordInfo, steps, selectedStepId,
    selectedCandidateIndex, selectedCandidateByStep, stepOrder } = data;

  return {
    ...data,
    ...(data.inputState === undefined && typeof resultInputMode === "string"
      ? { inputState: { draftTitle, method, workSummary, aiMaterials,
          resultInputMode, resultText, resultUrl, resultFiles } }
      : {}),
    ...(data.reviewState === undefined && typeof selectedCandidateIndex === "number"
      ? { reviewState: { draftTitle, recordInfo, steps, selectedStepId,
          selectedCandidateIndex, selectedCandidateByStep, stepOrder } }
      : {}),
  };
}

export async function updateRecordDraft(
  id: string,
  update: (current: DraftData) => DraftData | undefined,
  signal?: AbortSignal,
): Promise<void> {
  signal?.throwIfAborted();
  const db = await openDraftDB();

  try {
    signal?.throwIfAborted();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);
      const abort = () => transaction.abort();
      let updateError: unknown;

      signal?.addEventListener("abort", abort, { once: true });
      transaction.oncomplete = () => {
        signal?.removeEventListener("abort", abort);
        resolve();
      };
      transaction.onabort = () => {
        signal?.removeEventListener("abort", abort);
        reject(updateError ?? signal?.reason ?? transaction.error);
      };

      request.onsuccess = () => {
        try {
          signal?.throwIfAborted();
          const current = request.result as StoredDraft<DraftData> | undefined;
          const data = update(withDraftSections(current?.data ?? {}));
          if (data) store.put({ id, updatedAt: new Date().toISOString(), data });
        } catch (error) {
          updateError = error;
          transaction.abort();
        }
      };
    });
  } finally {
    db.close();
  }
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
      const saved = request.result as StoredDraft<DraftData> | undefined;
      resolve(saved ? { ...saved, data: withDraftSections(saved.data) as T } : null);
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}