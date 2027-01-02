const DB_NAME = "moaft-record-drafts";
const STORE_NAME = "drafts";

// 기록하기 저장 구조
// - data: 작성 중인 내용. 입력할 때마다 자동저장으로 덮어씀 (헤더의 '마지막 저장')
// - savedData: [임시저장]이나 업로드를 마친 시점의 내용. 여기까지 와야 실제로 저장된 기록
// - [저장하지 않고 나가기]를 누르면 data를 버리고 savedData로 되돌림 (savedData가 없으면 기록 삭제)
// - 새 기록을 만드는 흐름 기준. 저장된 기록 수정 화면은 따로 만들 예정
export type StoredDraft<T = unknown> = {
  id: string;
  updatedAt: string;
  data: T;
  savedData?: T;
  savedAt?: string;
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
          if (data)
            store.put({ ...current, id, updatedAt: new Date().toISOString(), data });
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

// 저장된 기록 한 건을 읽고 바꾸는 공통 처리. change가 돌려준 값으로 덮어쓰고, null이면 삭제
async function changeStoredDraft(
  id: string,
  change: (current: StoredDraft<DraftData>) => StoredDraft<DraftData> | null | undefined,
): Promise<void> {
  const db = await openDraftDB();

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error);
      request.onsuccess = () => {
        const current = request.result as StoredDraft<DraftData> | undefined;
        if (!current) return;
        const next = change(current);
        if (next === null) store.delete(id);
        else if (next) store.put(next);
      };
    });
  } finally {
    db.close();
  }
}

// 업로드까지 마친 기록인지 (제작 과정: isCompleted, 생성 모음: settingsState.uploadedAt)
function isUploadedDraft(data: DraftData): boolean {
  const settingsState = data.settingsState as { uploadedAt?: string } | undefined;
  return data.isCompleted === true || Boolean(settingsState?.uploadedAt);
}

// 입력을 처음부터 다시 시작할 때 이전 분석·편집 결과가 복원되지 않도록 작업본을 비운다.
export function resetRecordInput(id: string): Promise<void> {
  return updateRecordDraft(id, (current) => {
    if (isUploadedDraft(current)) throw new Error("업로드한 기록은 초기화할 수 없어요.");
    return current.kind === "variation" ? { kind: "variation" } : {};
  });
}

// [임시저장]·업로드를 마쳤을 때 호출: 지금 작성 중인 내용을 실제로 저장된 기록으로 확정
// [API 연결] 서버 임시저장 API로 교체합니다.
export function commitRecordDraft(id: string): Promise<void> {
  return changeStoredDraft(id, (current) => ({
    ...current,
    savedData: current.data,
    savedAt: new Date().toISOString(),
  }));
}

// [저장하지 않고 나가기]를 눌렀을 때 호출: 마지막 임시저장 이후 작성한 내용을 버림
// - 임시저장한 적이 있으면 그 시점 내용으로 되돌림
// - 한 번도 임시저장하지 않았으면 기록을 삭제 (임시저장을 누르지 않으면 아예 저장되지 않는 흐름)
// - 이미 업로드한 기록은 지우지 않음 (수정 화면이 따로 생기기 전까지 지금 화면으로 열릴 수 있어서 안전장치로 둠)
export function discardRecordDraft(id: string): Promise<void> {
  return changeStoredDraft(id, (current) => {
    if (current.savedData) {
      return {
        ...current,
        data: current.savedData,
        updatedAt: current.savedAt ?? current.updatedAt,
      };
    }
    return isUploadedDraft(current.data) ? undefined : null;
  });
}

export async function getRecordDraft<T>(
  id: string,
  source: "working" | "saved" = "working",
): Promise<StoredDraft<T> | null> {
  const db = await openDraftDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get(id);

    request.onsuccess = () => {
      db.close();
      const saved = request.result as StoredDraft<DraftData> | undefined;
      const data = source === "saved" ? saved?.savedData : saved?.data;
      resolve(
        saved && data
          ? {
              id: saved.id,
              updatedAt: (source === "saved" ? saved.savedAt : saved.updatedAt) ?? saved.updatedAt,
              data: withDraftSections(data) as T,
            }
          : null,
      );
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

// [API 연결] 임시저장 목록 조회 API로 대체
// 홈 화면에 표시할 임시저장 기록 목록 조회
export async function listSavedRecordDrafts<T>(): Promise<
  StoredDraft<T>[]
> {
  const db = await openDraftDB();

  try {
    const records = await new Promise<StoredDraft<DraftData>[]>(
      (resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readonly");
        const request = transaction.objectStore(STORE_NAME).getAll();

        request.onsuccess = () =>
          resolve(request.result as StoredDraft<DraftData>[]);

        request.onerror = () => reject(request.error);
        transaction.onabort = () => reject(transaction.error);
      },
    );

    const drafts: StoredDraft<T>[] = [];

    for (const record of records) {
      const data = record.savedData;

      // 임시저장하지 않았거나 업로드가 완료된 기록은 제외
      if (
        !data ||
        isUploadedDraft(data) ||
        isUploadedDraft(record.data)
      ) {
        continue;
      }

      drafts.push({
        id: record.id,
        updatedAt: record.savedAt ?? record.updatedAt,
        data: withDraftSections(data) as T,
      });
    }

    return drafts.sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
  } finally {
    db.close();
  }
}

// [API 연결] 임시저장 기록 삭제 API로 대체
export async function deleteSavedRecordDrafts(
  ids: string[],
): Promise<void> {
  if (ids.length === 0) return;

  const db = await openDraftDB();

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);

      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error);

      for (const id of new Set(ids)) {
        const request = store.get(id);

        request.onsuccess = () => {
          const record = request.result as
            | StoredDraft<DraftData>
            | undefined;

          // 실제 임시저장 기록만 삭제
          // 업로드 완료 기록은 삭제하지 않음
          if (
            !record?.savedData ||
            isUploadedDraft(record.savedData) ||
            isUploadedDraft(record.data)
          ) {
            return;
          }

          store.delete(id);
        };
      }
    });
  } finally {
    db.close();
  }
}
