import { useLayoutEffect, useRef, type ReactNode } from "react";

import TextButton from "../ui/TextButton";
import ActionButton from "../ui/ActionButton";

import iconClose from "../../assets/icons/IconCloseInverse.svg";
import iconViewOff from "../../assets/icons/IconView-off.svg";
import iconForward from "../../assets/icons/IconForward.svg";

type LandingRecordDetailSheetProps = {
  title: string;
  unavailable?: boolean;
  onClose: () => void;
  children?: ReactNode;
};

export default function LandingRecordDetailSheet({
  title,
  unavailable = false,
  onClose,
  children,
}: LandingRecordDetailSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousOverflow =
      document.documentElement.style.overflow;

    document.documentElement.style.overflow = "hidden";

    dialog.showModal();

    return () => {
      dialog.close();
      document.documentElement.style.overflow =
        previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${title} 기록 상세`}
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        if (
          event.button === 0 &&
          event.target === event.currentTarget
        ) {
          onClose();
        }
      }}
      className="
        fixed inset-0 m-0
        h-dvh max-h-none w-full max-w-none
        flex-col overflow-hidden
        border-0 bg-transparent p-0
        open:flex
        backdrop:bg-fill-layer-overlay
      "
    >
      {/* 상단 닫기 영역 */}
      <div
        className="
          pointer-events-none flex h-[136px] shrink-0
          items-end justify-end px-moaft-padding-xxl
        "
      >
        <div
          className="
            pointer-events-auto
            [&_button]:text-fg-neutral-inverse
          "
        >
          <TextButton
            label="닫기"
            trailingIcon={
              <img
                src={iconClose}
                alt=""
                aria-hidden="true"
              />
            }
            onClick={onClose}
          />
        </div>
      </div>

      {/* 기록 상세 시트 */}
      <section
        className="
          flex min-h-0 w-full flex-1 flex-col
          overflow-hidden rounded-t-[24px]
          border-t border-border-neutral-weak
          bg-surface-subtle
        "
      >
        {unavailable ? (
          <div
            className="
              flex min-h-0 flex-1 flex-col
              items-center justify-center
              overflow-y-auto px-moaft-padding-xl
              py-moaft-padding-xxl
            "
          >
            <div
              className="
                flex w-full max-w-[320px] flex-col
                items-center gap-moaft-gap-l
                text-center
              "
            >
              <div
                className="
                  flex size-[42px] shrink-0
                  items-center justify-center
                  rounded-moaft-full bg-surface-light
                "
              >
                <img
                  src={iconViewOff}
                  alt=""
                  className="size-6"
                />
              </div>

              <div className="flex flex-col gap-moaft-gap-s">
                <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                  볼 수 없는 기록이에요
                </h2>

                <p className="typo-ko-body-regular text-fg-neutral-description">
                  작성자가 공개를 중단했거나 삭제한 기록이에요.
                </p>
              </div>

              <ActionButton
                label="다른 작업 둘러보기"
                variant="tertiary"
                size="S"
                trailingIcon={
                  <img src={iconForward} alt="" />
                }
                onClick={onClose}
              />
            </div>
          </div>
        ) : (
          children
        )}
      </section>
    </dialog>
  );
}