import { useState } from "react";
import { resetRecordInput } from "../utils/recordDraftDB";

export function useRecordInputReset(draftId: string) {
  const [controller, setController] = useState(() => new AbortController());

  const resetInput = async () => {
    // 초기화 전 예약된 저장과 진행 중인 저장을 함께 취소한다.
    controller.abort();
    try {
      await resetRecordInput(draftId);
    } finally {
      setController(new AbortController());
    }
  };

  return { resetInput, saveSignal: controller.signal };
}
