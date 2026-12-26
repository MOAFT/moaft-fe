import { useSyncExternalStore } from "react";
import type { LibraryRecord } from "../mocks/library";

type RecordId = LibraryRecord["id"];

type BookmarkState = {
  removedIds: ReadonlySet<RecordId>;
  undoId: RecordId | null;
};

const UNDO_TIME_MS = 5000;

// mock 전용. 검색·필터·탭 변경으로 목록이 다시 마운트돼도 상태를 유지한다.
// API 연동 시 서버의 북마크 데이터로 대체한다.
let state: BookmarkState = {
  removedIds: new Set(),
  undoId: null,
};

let timeoutId: number | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

function update(next: BookmarkState) {
  state = next;
  listeners.forEach((notify) => notify());
}

function removeBookmark(id: RecordId) {
  if (state.removedIds.has(id)) return;

  // 연속 해제 시 마지막 한 건에 새 5초를 부여한다.
  window.clearTimeout(timeoutId);

  update({
    removedIds: new Set(state.removedIds).add(id),
    undoId: id,
  });

  timeoutId = window.setTimeout(() => {
    update({ ...state, undoId: null });
  }, UNDO_TIME_MS);
}

function undoRemoval(id: RecordId) {
  if (state.undoId !== id) return;

  window.clearTimeout(timeoutId);

  const removedIds = new Set(state.removedIds);
  removedIds.delete(id);

  update({ removedIds, undoId: null });
}

export default function useLibraryBookmarks() {
  const { removedIds, undoId } = useSyncExternalStore(
    subscribe,
    getSnapshot,
  );

  return {
    removedIds,
    removeBookmark,
    undo: undoId === null ? null : () => undoRemoval(undoId),
  };
}