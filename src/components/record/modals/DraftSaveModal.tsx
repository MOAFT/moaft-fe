import { useId, useState } from "react";

import Modal from "../../ui/Modal";
import SheetHeader from "../../ui/SheetHeader";
import TextField from "../../ui/TextField";
import BottomCTA from "../../common/BottomCTA";

type DraftSaveModalProps = {
  initialTitle: string; // 처음 채워 둘 작업 제목. 이전에 임시저장한 제목이 있으면 그 값
  onSave: (title: string) => Promise<void>; // [저장] 클릭 시 실행. 비운 제목은 '무제'로 바꿔 넘김. 실패하면 에러를 던짐
  onClose: () => void; // 닫기 버튼, ESC로 닫을 때 실행. 저장에 성공했을 때 닫는 것은 onSave 쪽에서 처리
  saveDisabled?: boolean; // 저장 버튼 비활성화 여부 (저장 준비 전, 업로드 중 등)
};

const TITLE_MAX_LENGTH = 40;
const DEFAULT_TITLE = "무제";

// 기록하기 헤더의 [임시저장] 버튼이나 이탈 확인 모달의 [임시저장하고 나가기]로 여는 임시저장 모달
// 제작 과정·생성 모음 기록하기 공통
export default function DraftSaveModal({
  initialTitle,
  onSave,
  onClose,
  saveDisabled = false,
}: DraftSaveModalProps) {
  const headerId = useId();
  const inputId = useId();
  const [title, setTitle] = useState(initialTitle);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    setErrorMessage("");
    try {
      await onSave(title.trim() || DEFAULT_TITLE);
    } catch (error) {
      console.error("임시저장에 실패했어요.", error);
      setErrorMessage("임시저장에 실패했어요. 다시 시도해 주세요.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal labelledBy={headerId} onClose={onClose} dialogClassName="!max-w-[480px]">
      <SheetHeader
        title="임시저장"
        titleId={headerId}
        showDescription={false}
        onClose={onClose}
      />

      <TextField
        id={inputId}
        label="작업 제목"
        placeholder={DEFAULT_TITLE}
        value={title}
        onChange={setTitle}
        maxLength={TITLE_MAX_LENGTH}
      />

      <div className="flex w-full flex-col gap-moaft-gap-s">
        {errorMessage && (
          <p role="alert" className="typo-ko-caption-regular text-fg-system-strong">
            {errorMessage}
          </p>
        )}
        <BottomCTA
          primaryLabel="저장"
          fixed={false}
          primaryDisabled={saveDisabled || isSaving}
          onPrimaryClick={() => void handleSave()}
        />
      </div>
    </Modal>
  );
}
