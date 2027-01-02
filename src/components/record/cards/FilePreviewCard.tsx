import IconButton from "../../ui/IconButton";
import iconClose from "../../../assets/icons/IconClose.svg";

type FilePreviewCardProps = {
  fileName: string;
  fileType: string;
  previewSrc?: string;
  state?: "default" | "hover" | "pressed" | "error";
  errorMessage?: string;
  onClick?: () => void;
  onRemove?: () => void;
  className?: string;
};

export default function FilePreviewCard({
  fileName,
  fileType,
  previewSrc,
  state = "default",
  errorMessage,
  onClick,
  onRemove,
  className = "",
}: FilePreviewCardProps) {
  const isError = state === "error";
  const isHover = state === "hover";
  const isPressed = state === "pressed";

  // Error 상태를 제외하고 Hover, Pressed 상태를 적용
  const stateClasses = isError
    ? "border-border-system-error bg-fill-system-default"
    : `bg-fill-tertiary-inverse hover:border-border-primary-default active:border-border-primary-default active:shadow-[inset_0_0_0_9999px_var(--color-fill-state-pressed)] ${
        isHover || isPressed
          ? "border-border-primary-default"
          : "border-transparent"
      } ${
        isPressed
          ? "shadow-[inset_0_0_0_9999px_var(--color-fill-state-pressed)]"
          : ""
      }`;

  // 모바일에서는 삭제 콜백이 있는 경우 항상 버튼 표시
  // PC에서는 기존 Hover 동작 유지
  const showRemoveButton = Boolean(onRemove);
  const showDesktopRemoveButton =
    showRemoveButton && !isError && !isPressed;

  const removeButtonClasses = !showDesktopRemoveButton
    ? "md:hidden"
    : isHover
      ? "opacity-100"
      : "opacity-100 md:pointer-events-none md:opacity-0 md:group-hover:pointer-events-auto md:group-hover:opacity-100 md:group-focus-within:pointer-events-auto md:group-focus-within:opacity-100";

  const textPaddingClasses = showRemoveButton
    ? `max-md:pr-7 ${
        showDesktopRemoveButton
          ? `md:group-hover:pr-8 md:group-focus-within:pr-8 ${
              isHover ? "md:pr-8" : ""
            }`
          : ""
      }`
    : "";

  return (
    <div
      className={`group relative flex h-[84px] w-[280px] shrink-0 items-center gap-moaft-gap-s rounded-moaft-m border p-[11px] max-md:max-w-full ${stateClasses} ${className}`}
    >
      {/* 카드 클릭 영역 */}
      {onClick && (
        <button
          type="button"
          aria-label={`${fileName} 파일 열기`}
          onClick={onClick}
          className="absolute inset-0 z-10 cursor-pointer rounded-moaft-m focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-primary-default"
        />
      )}

      {/* 파일 미리보기 이미지 */}
      {previewSrc && (
        <img
          src={previewSrc}
          alt=""
          className="pointer-events-none h-[60px] w-[60px] shrink-0 rounded-moaft-s object-cover"
        />
      )}

      {/* 파일 이름 및 유형 */}
      <div
        className={`pointer-events-none flex min-w-0 flex-1 flex-col gap-moaft-gap-xs ${textPaddingClasses}`}
      >
        <p
          className={`w-full truncate typo-ko-label-1-medium ${
            isError ? "text-fg-system-default" : "text-fg-neutral-title"
          }`}
          title={fileName}
        >
          {fileName}
        </p>

        <p
          className={`w-full truncate typo-ko-label-2-regular ${
            isError ? "text-fg-system-default" : "text-fg-neutral-caption"
          }`}
        >
          {isError ? (
            errorMessage !== undefined ? (
              errorMessage
            ) : (
              <>
                <span className="md:hidden">
                  지원하지 않는 파일 형식
                </span>

                <span className="hidden md:inline">
                  지원하지 않는 파일 형식이에요.
                </span>
              </>
            )
          ) : (
            fileType
          )}
        </p>
      </div>

      {/* 파일 삭제 버튼 */}
      {showRemoveButton && (
        <div className={`absolute right-3 top-3 z-20 ${removeButtonClasses}`}>
          <IconButton
            icon={<img src={iconClose} alt="" />}
            size="S"
            variant="default"
            ariaLabel={`${fileName} 파일 삭제`}
            onClick={onRemove}
          />
        </div>
      )}
    </div>
  );
}