import { useId } from "react";

import Modal from "../../ui/Modal";
import SheetHeader from "../../ui/SheetHeader";
import TextField from "../../ui/TextField";
import BottomCTA from "../../common/BottomCTA";

type DraftSaveModalProps = {
  title: string; // 작업 제목 입력값. 이전에 임시저장한 제목이 있으면 그 값으로 시작
  onTitleChange: (value: string) => void; // 작업 제목 변경 시 실행
  onSave: () => void; // 저장 버튼 클릭 시 실행. 제목이 비어 있으면 '무제'로 저장하는 것은 호출하는 쪽에서 처리
  onClose: () => void; // 닫기 버튼, ESC로 닫을 때 실행
  saveDisabled?: boolean; // 저장 버튼 비활성화 여부 (저장 준비 전, 업로드 중 등)
  errorMessage?: string; // 저장 실패 시 버튼 위에 표시할 문구
};

const TITLE_MAX_LENGTH = 40;

export default function DraftSaveModal({
  title,
  onTitleChange,
  onSave,
  onClose,
  saveDisabled = false,
  errorMessage,
}: DraftSaveModalProps) {
  const headerId = useId();
  const inputId = useId();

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
        placeholder="무제"
        value={title}
        onChange={onTitleChange}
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
          primaryDisabled={saveDisabled}
          onPrimaryClick={onSave}
        />
      </div>
    </Modal>
  );
}
