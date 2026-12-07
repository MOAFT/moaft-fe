import { useId } from "react";

import Modal from "../../ui/Modal";
import ActionButton from "../../ui/ActionButton";
import TextButton from "../../ui/TextButton";
import UploadSummaryCard from "../cards/UploadSummaryCard";
import type { UploadSummary } from "../cards/UploadSummaryCard";
import iconClose from "../../../assets/icons/IconClose.svg";
import iconStatus from "../../../assets/icons/icon-status.svg";
import iconError from "../../../assets/icons/IconError.svg";

type UploadErrorModalProps = {
  summary: UploadSummary; // 업로드하려던 기록 요약
  errorCode: string; // 표시할 오류 코드
  onInquiry: () => void; // [문의하기] 클릭 시 실행
  onRetry: () => void; // [다시 저장하기] 클릭 시 실행
  onClose: () => void; // [X], [나중에 하기], ESC로 닫을 때 실행
};

// 기록 업로드에 실패했을 때 표시하는 오류 모달
export default function UploadErrorModal({
  summary,
  errorCode,
  onInquiry,
  onRetry,
  onClose,
}: UploadErrorModalProps) {
  const titleId = useId();

  return (
    <Modal labelledBy={titleId} onClose={onClose} className="relative">
      <button
        type="button"
        aria-label="모달 닫기"
        onClick={onClose}
        className="absolute right-moaft-padding-m top-moaft-padding-m flex size-11 items-center justify-center rounded-moaft-full text-fg-neutral-title"
      >
        <img src={iconClose} alt="" aria-hidden="true" className="size-6" />
      </button>

      <div className="flex flex-col items-center gap-moaft-gap-m text-center">
        <div className="flex size-10 items-center justify-center rounded-moaft-full bg-[#fff1f2]">
          <img src={iconStatus} alt="" aria-hidden="true" className="size-6" />
        </div>

        <div className="flex flex-col gap-moaft-gap-s">
          <h2 id={titleId} className="typo-ko-heading-2-semibold text-fg-neutral-title">
            기록을 업로드하지 못했어요
          </h2>
          <p className="typo-ko-body-regular text-fg-neutral-description">
            저장 중 문제가 발생했어요.
            <br />
            잠시 후 다시 시도해 주세요.
          </p>
        </div>
      </div>

      <UploadSummaryCard summary={summary} className="bg-[#ededf1]">
        <div className="flex items-center justify-between gap-moaft-gap-s">
          <p className="flex items-center gap-moaft-gap-s typo-ko-label-2-regular text-fg-neutral-title">
            <img src={iconError} alt="" aria-hidden="true" className="size-6 shrink-0" />
            오류 코드 {errorCode}
          </p>
          <TextButton label="문의하기" underline onClick={onInquiry} />
        </div>
      </UploadSummaryCard>

      <div className="flex w-full gap-moaft-gap-m">
        <ActionButton
          label="나중에 하기"
          variant="tertiary"
          size="M"
          fullWidth
          onClick={onClose}
        />
        <ActionButton label="다시 저장하기" size="M" fullWidth onClick={onRetry} />
      </div>
    </Modal>
  );
}
