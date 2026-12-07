import { useId } from "react";

import Modal from "../../ui/Modal";
import ActionButton from "../../ui/ActionButton";
import TextButton from "../../ui/TextButton";
import UploadSummaryCard from "../cards/UploadSummaryCard";
import type { UploadSummary } from "../cards/UploadSummaryCard";
import iconCheck from "../../../assets/icons/IconCheck.svg";
import iconLink from "../../../assets/icons/IconLink.svg";

type UploadCompleteModalProps = {
  summary: UploadSummary; // 업로드한 기록 요약
  isPublic: boolean; // 공개 기록이면 공유 링크 영역을 표시
  shareUrl: string; // 공유 링크
  isLinkCopied: boolean; // 링크 복사 완료 여부
  onCopyLink: () => void; // [링크 복사] 클릭 시 실행
  onStartNew: () => void; // [새 기록 시작하기] 클릭 시 실행
  onViewRecord: () => void; // [기록 보러가기] 클릭 시 실행
  onClose: () => void; // 바깥 영역, ESC로 닫을 때 실행
};

// 기록 업로드가 끝났을 때 표시하는 완료 모달
export default function UploadCompleteModal({
  summary,
  isPublic,
  shareUrl,
  isLinkCopied,
  onCopyLink,
  onStartNew,
  onViewRecord,
  onClose,
}: UploadCompleteModalProps) {
  const titleId = useId();

  return (
    <Modal labelledBy={titleId} onClose={onClose} closeOnBackdrop>
      <div className="flex flex-col items-center gap-moaft-gap-m text-center">
        <div className="flex size-10 items-center justify-center rounded-moaft-full bg-fill-primary-assistive">
          <img src={iconCheck} alt="" aria-hidden="true" className="size-5" />
        </div>

        <div className="flex flex-col gap-moaft-gap-s">
          <h2 id={titleId} className="typo-ko-heading-2-semibold text-fg-neutral-title">
            업로드가 완료되었어요
          </h2>
          <p className="typo-ko-body-regular text-fg-neutral-description">
            기록이 보관함에 저장되었어요.
            {isPublic && (
              <>
                <br />
                공유 링크로 다른 사람에게 바로 공유할 수 있어요.
              </>
            )}
          </p>
        </div>
      </div>

      <UploadSummaryCard summary={summary}>
        {isPublic && (
          <div className="flex min-w-0 items-center gap-moaft-gap-s">
            <img src={iconLink} alt="" aria-hidden="true" className="size-6 shrink-0" />
            <p className="min-w-0 flex-1 truncate typo-ko-label-2-regular text-fg-neutral-title">
              {shareUrl.replace(/^https?:\/\//, "")}
            </p>
            <div className="shrink-0 whitespace-nowrap">
              <TextButton
                label={isLinkCopied ? "복사 완료" : "링크 복사"}
                underline
                onClick={onCopyLink}
              />
            </div>
          </div>
        )}
      </UploadSummaryCard>

      <div className="flex items-center justify-end gap-moaft-gap-l">
        <TextButton label="새 기록 시작하기" underline={false} onClick={onStartNew} />
        <ActionButton label="기록 보러가기" size="M" onClick={onViewRecord} />
      </div>
    </Modal>
  );
}
