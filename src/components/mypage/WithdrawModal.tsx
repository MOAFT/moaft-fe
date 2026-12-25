import { useId, useRef, useState } from "react";

import Modal from "../ui/Modal";
import CheckBox from "../ui/CheckBox";
import TextField from "../ui/TextField";
import ActionButton from "../ui/ActionButton";

type WithdrawModalProps = {
  handle: string;
  onConfirm: () => void;
  onClose: () => void;
};

export default function WithdrawModal({ handle, onConfirm, onClose }: WithdrawModalProps) {
  const titleId = useId();
  const handleInputRef = useRef<HTMLInputElement>(null);

  const [confirmed, setConfirmed] = useState(false);
  const [handleInput, setHandleInput] = useState("");

  const canWithdraw = confirmed && handleInput === handle;

  return (
    <Modal
      labelledBy={titleId}
      onClose={onClose}
      dialogClassName="!max-w-[400px]"
      className="gap-moaft-gap-l"
    >
      <h2 id={titleId} className="typo-ko-heading-2-bold text-fg-neutral-title">
        서비스를 탈퇴하시겠어요?
      </h2>

      <div className="flex flex-col gap-moaft-gap-m">
        <div className="rounded-moaft-m bg-fill-system-default p-moaft-padding-m">
          <p className="typo-ko-label-2-regular text-fg-system-default">
            계정 및 작성한 기록이 즉시 영구 삭제되며, 복구할 수 없어요.
            <br />* 타인이 복제해서 사용한 기록에 대해서는 권한이 없어요.
          </p>
        </div>
        <CheckBox
          checked={confirmed}
          label="위 내용을 확인했어요 (필수)"
          onChange={setConfirmed}
        />
      </div>

      <TextField
        ref={handleInputRef}
        id="withdraw-handle"
        label="아이디 확인"
        value={handleInput}
        onChange={setHandleInput}
        placeholder={handle}
        caption="아이디를 똑같이 입력해 주세요"
        showCaption
      />

      <div className="flex w-full gap-moaft-gap-s">
        <div className="flex-1">
          <ActionButton label="취소" variant="tertiary" fullWidth onClick={onClose} />
        </div>
        <div className="flex-1">
          <ActionButton
            label="탈퇴하기"
            fullWidth
            disabled={!canWithdraw}
            onClick={onConfirm}
          />
        </div>
      </div>
    </Modal>
  );
}
