import { useId } from "react";
import type { ReactNode } from "react";

import Modal from "./Modal";
import ActionButton from "./ActionButton";
import TextButton from "./TextButton";
import IconButton from "./IconButton";
import closeIcon from "../../assets/icons/IconClose.svg";

type DialogProps = {
  // alert: 확인 버튼 1개 / confirm: 취소·실행 버튼 2개 / options: 닫기 + 주요 버튼 + 텍스트 버튼
  type?: "alert" | "confirm" | "options";
  title: string; // 헤더 문구. 두 줄까지 노출
  description?: ReactNode; // 헤더 아래 설명 문구
  primaryLabel: string; // 주요 버튼 문구
  onPrimaryClick: () => void; // 주요 버튼 클릭 시 실행
  primaryDisabled?: boolean; // 주요 버튼 비활성화 여부
  secondaryLabel?: string; // confirm의 취소 버튼, options의 텍스트 버튼 문구
  onSecondaryClick?: () => void; // 보조 버튼 클릭 시 실행. 없으면 onClose 실행
  onClose: () => void; // ESC, 닫기 버튼 등으로 닫을 때 실행
  closeOnBackdrop?: boolean; // 바깥 영역 클릭 시 닫기 여부. 기본값은 false
};

export default function Dialog({
  type = "confirm",
  title,
  description,
  primaryLabel,
  onPrimaryClick,
  primaryDisabled = false,
  secondaryLabel = type === "confirm" ? "취소" : undefined,
  onSecondaryClick,
  onClose,
  closeOnBackdrop = false,
}: DialogProps) {
  const titleId = useId();
  const handleSecondary = onSecondaryClick ?? onClose;

  const textContainer = (
    <div className="flex min-w-0 flex-1 flex-col gap-moaft-gap-s break-keep [overflow-wrap:anywhere]">
      <h2
        id={titleId}
        className="typo-ko-heading-2-bold line-clamp-2 whitespace-pre-line text-fg-neutral-title"
      >
        {title}
      </h2>
      {description && (
        <p className="typo-ko-body-regular whitespace-pre-line text-fg-neutral-description">
          {description}
        </p>
      )}
    </div>
  );

  return (
    <Modal
      labelledBy={titleId}
      onClose={onClose}
      closeOnBackdrop={closeOnBackdrop}
      dialogClassName="!max-w-[400px]"
    >
      {type === "options" ? (
        <div className="flex w-full items-start gap-moaft-gap-l">
          {textContainer}
          <IconButton
            icon={<img src={closeIcon} alt="" aria-hidden="true" />}
            ariaLabel="닫기"
            onClick={onClose}
          />
        </div>
      ) : (
        textContainer
      )}

      {type === "confirm" && (
        <div className="flex w-full items-center gap-moaft-gap-s">
          <div className="flex-1">
            <ActionButton
              label={secondaryLabel ?? "취소"}
              variant="tertiary"
              fullWidth
              onClick={handleSecondary}
            />
          </div>
          <div className="flex-1">
            <ActionButton
              label={primaryLabel}
              fullWidth
              onClick={onPrimaryClick}
              disabled={primaryDisabled}
            />
          </div>
        </div>
      )}

      {type === "alert" && (
        <div className="flex w-full justify-end">
          <ActionButton
            label={primaryLabel}
            onClick={onPrimaryClick}
            disabled={primaryDisabled}
          />
        </div>
      )}

      {type === "options" && (
        <div className="flex w-full flex-col items-center gap-moaft-gap-xs">
          <ActionButton
            label={primaryLabel}
            fullWidth
            onClick={onPrimaryClick}
            disabled={primaryDisabled}
          />
          {secondaryLabel && (
            <TextButton label={secondaryLabel} onClick={handleSecondary} />
          )}
        </div>
      )}
    </Modal>
  );
}
