import { useCallback, useEffect, useState } from "react";

export type SaveStatus = "saving" | "saved" | null;

const AUTO_SAVE_DELAY = 2000;

// 입력이 멈추고 2초 뒤 자동저장하고, 헤더에 보여줄 저장 상태를 돌려줌
// - save: 지금 화면 값을 저장하는 함수. 화면 값이 바뀌면 함수도 새로 만들어지도록 useCallback으로 감싸서 넘김
// - enabled: 저장된 값을 다 불러온 뒤에만 true (불러오기 전 빈 값으로 덮어쓰지 않도록)
// - saveNow: [임시저장] 버튼처럼 바로 저장할 때 사용. 성공하면 true
export function useAutoSave(save: () => Promise<void>, enabled: boolean, signal?: AbortSignal) {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(null);
  const [savedAtText, setSavedAtText] = useState("");

  const saveNow = useCallback(async () => {
    if (signal?.aborted) return false;
    setSaveStatus("saving");
    try {
      await save();
      if (signal?.aborted) return false;
      setSaveStatus("saved");
      setSavedAtText("마지막 저장: 방금");
      return true;
    } catch (error) {
      if (signal?.aborted) return false;
      console.error("저장에 실패했어요.", error);
      setSaveStatus(null);
      setSavedAtText("");
      return false;
    }
  }, [save, signal]);

  useEffect(() => {
    if (!enabled) return;
    const timeoutId = window.setTimeout(() => {
      void saveNow();
    }, AUTO_SAVE_DELAY);
    return () => window.clearTimeout(timeoutId);
  }, [enabled, saveNow]);

  return { saveStatus, savedAtText, saveNow };
}
