import { useId } from "react";

import Modal from "../../ui/Modal";
import TextButton from "../../ui/TextButton";

type UploadProgressModalProps = {
  onCancel: () => void; // [취소하기] 또는 ESC로 업로드를 취소할 때 실행
};

// 기록을 업로드하는 동안 표시하는 진행 모달
export default function UploadProgressModal({ onCancel }: UploadProgressModalProps) {
  const titleId = useId();

  return (
    <Modal labelledBy={titleId} onClose={onCancel} className="items-center">
      <div
        aria-hidden="true"
        className="size-[200px]"
        style={{
          backgroundImage:
            "conic-gradient(#e9e9e9 25%, #fff 0 50%, #e9e9e9 0 75%, #fff 0)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="flex w-full flex-col items-center">
        <p id={titleId} className="typo-ko-heading-2-semibold text-fg-neutral-title">
          업로드 중...
        </p>
        <TextButton label="취소하기" underline onClick={onCancel} />
      </div>
    </Modal>
  );
}
