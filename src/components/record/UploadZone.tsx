
import { useRef, useState } from "react";
import type { DragEvent, ReactNode } from "react";

import TextButton from "../ui/TextButton";

type UploadZoneProps = {
  title?: string;
  description?: string;
  showDescription?: boolean;
  showIcon?: boolean;
  icon?: ReactNode;
  state?: "default" | "active" | "error";
  accept?: string;
  multiple?: boolean;
  onFilesSelect: (files: File[]) => void;
  className?: string;
};

export default function UploadZone({
  title = "파일 끌어다 놓기",
  description = "이미지, 영상, 파일, 텍스트를 등록할 수 있어요",
  showDescription = true,
  showIcon = true,
  icon,
  state = "default",
  accept,
  multiple = false,
  onFilesSelect,
  className = "",
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCount = useRef(0);

  const [isDragging, setIsDragging] = useState(false);

  const currentState = isDragging ? "active" : state;

  const stateClasses = {
    default:
      "bg-surface-light border-2 border-dashed border-border-neutral-default gap-moaft-gap-xs",
    active:
      "bg-fill-primary-assistive border border-border-primary-default gap-moaft-gap-xs",
    error:
      "bg-surface-light border border-border-system-error gap-moaft-gap-xs",
  };

  const isAcceptedFile = (file: File) => {
    const acceptedTypes = (accept ?? "")
      .split(",")
      .map((type) => type.trim().toLowerCase())
      .filter(Boolean);

    if (acceptedTypes.length === 0) return true;

    const fileName = file.name.toLowerCase();
    const fileType = file.type.toLowerCase();

    return acceptedTypes.some((type) => {
      if (type.startsWith(".")) {
        return fileName.endsWith(type);
      }

      if (type.endsWith("/*")) {
        return fileType.startsWith(type.slice(0, -1));
      }

      return fileType === type;
    });
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const selectedFiles = Array.from(files).filter(isAcceptedFile);

    if (selectedFiles.length === 0) return;

    onFilesSelect(
      multiple ? selectedFiles : selectedFiles.slice(0, 1)
    );
  };

  const handleDragEnter = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();

    if (!event.dataTransfer.types.includes("Files")) return;

    dragCount.current += 1;
    setIsDragging(true);
  };

  const handleDragLeave = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();

    dragCount.current = Math.max(0, dragCount.current - 1);

    if (dragCount.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();

    dragCount.current = 0;
    setIsDragging(false);

    handleFiles(event.dataTransfer.files);
  };

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
      className={`
        flex min-h-[200px] w-full flex-col
        items-center justify-center
        rounded-moaft-m p-moaft-padding-xxl
        ${stateClasses[currentState]}
        ${className}
      `}
    >
      {showIcon && icon && (
        <span
          aria-hidden="true"
          className="flex size-6 shrink-0 items-center justify-center"
        >
          {icon}
        </span>
      )}

      <div className="flex w-full flex-col items-center gap-moaft-gap-xs text-center">
        <p className="typo-ko-body-semibold text-fg-neutral-title">
          {title}
        </p>

        {showDescription && (
          <p
            className={`typo-ko-label-2-regular ${
              currentState === "error"
                ? "text-fg-neutral-description"
                : "text-fg-neutral-caption"
            }`}
          >
            {description}
          </p>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(event) => {
          handleFiles(event.currentTarget.files);
          event.currentTarget.value = "";
        }}
      />

      <div className="[&_button]:text-fg-accent-strong">
        <TextButton
          label="장치에서 업로드하기"
          onClick={() => inputRef.current?.click()}
        />
      </div>
    </div>
  );
}
