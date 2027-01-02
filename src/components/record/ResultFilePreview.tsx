import { useEffect, useState } from "react";
import TextButton from "../ui/TextButton";
import CheckBox from "../ui/CheckBox";
import { isWebUrl } from "../../utils/isWebUrl";

type ResultFilePreviewProps = {
  file?: File;
  variationType?: string;
  src?: string;
  alt?: string;
  className?: string;
  onChangeFile?: () => void;
  onImageClick?: () => void;
  // 전달하면 마우스를 올렸을 때 어두운 오버레이와 [대표] 체크박스·[파일 변경]을 표시 (생성 모음 편집)
  representative?: {
    checked: boolean;
    onChange: (checked: boolean) => void;
  };
};

type PreviewKind = "image" | "video" | "audio" | "pdf" | "text" | "file" | "link";

const TEXT_PREVIEW_EXTENSIONS = new Set([
  "c",
  "cc",
  "cpp",
  "css",
  "csv",
  "go",
  "h",
  "html",
  "java",
  "js",
  "jsx",
  "json",
  "kt",
  "log",
  "md",
  "mjs",
  "py",
  "sh",
  "sql",
  "ts",
  "tsx",
  "txt",
  "xml",
  "yaml",
  "yml",
]);

const IMAGE_PREVIEW_EXTENSIONS = new Set([
  "avif",
  "bmp",
  "gif",
  "ico",
  "jpeg",
  "jpg",
  "png",
  "svg",
  "webp",
]);
const VIDEO_PREVIEW_EXTENSIONS = new Set(["m4v", "mov", "mp4", "ogv", "webm"]);
const AUDIO_PREVIEW_EXTENSIONS = new Set([
  "aac",
  "m4a",
  "mp3",
  "oga",
  "ogg",
  "wav",
]);

const TEXT_PREVIEW_LIMIT = 512 * 1024;

function getPreviewKind(file: File): PreviewKind {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";

  if (
    file.type.startsWith("image/") ||
    IMAGE_PREVIEW_EXTENSIONS.has(extension)
  ) {
    return "image";
  }
  if (
    file.type.startsWith("video/") ||
    VIDEO_PREVIEW_EXTENSIONS.has(extension)
  ) {
    return "video";
  }
  if (
    file.type.startsWith("audio/") ||
    AUDIO_PREVIEW_EXTENSIONS.has(extension)
  ) {
    return "audio";
  }
  if (file.type === "application/pdf" || extension === "pdf") return "pdf";
  if (
    file.type.startsWith("text/") ||
    file.type === "application/json" ||
    TEXT_PREVIEW_EXTENSIONS.has(extension)
  ) {
    return "text";
  }

  return "file";
}

function formatFileSize(size: number) {
  if (size < 1024) return `${size}B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)}KB`;
  return `${(size / (1024 * 1024)).toFixed(1)}MB`;
}

export default function ResultFilePreview({
  file,
  variationType,
  src,
  alt = "결과물 미리보기",
  className = "",
  onChangeFile,
  onImageClick,
  representative,
}: ResultFilePreviewProps) {
  const [createdSrc, setCreatedSrc] = useState("");
  const [textContent, setTextContent] = useState("");
  const [isTextLoading, setIsTextLoading] = useState(false);
  const [textReadError, setTextReadError] = useState(false);

  const previewKind = variationType === "결과물 링크"
    ? "link"
    : variationType === "텍스트"
      ? "text"
    : file ? getPreviewKind(file) : "image";

  useEffect(() => {
    if (!file || src) {
      setCreatedSrc("");
      return;
    }

    const previewFile = variationType && previewKind === "pdf"
      ? new Blob([file], { type: "application/pdf" })
      : file;
    const objectUrl = URL.createObjectURL(previewFile);
    setCreatedSrc(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file, src, variationType, previewKind]);

  useEffect(() => {
    if (!file || (previewKind !== "text" && previewKind !== "link")) {
      setTextContent("");
      setIsTextLoading(false);
      setTextReadError(false);
      return;
    }

    let isCurrent = true;
    setTextContent("");
    setIsTextLoading(true);
    setTextReadError(false);

    file
      .slice(0, TEXT_PREVIEW_LIMIT)
      .text()
      .then((content) => {
        if (isCurrent) setTextContent(content);
      })
      .catch(() => {
        if (isCurrent) setTextReadError(true);
      })
      .finally(() => {
        if (isCurrent) setIsTextLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [file, previewKind]);

  const previewSrc = src || createdSrc;

  const changeFileButtonPosition =
    previewKind === "video"
      ? "right-moaft-padding-m top-moaft-padding-m"
      : "bottom-moaft-padding-m right-moaft-padding-m";

  // 파일 변경 버튼·대표 체크박스·오버레이는 마우스를 올리거나 키보드로 포커스했을 때만 표시
  const hoverOnlyClass =
    "opacity-0 transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] motion-reduce:transition-none group-hover:opacity-100 group-focus-within:opacity-100";

  // 조작할 버튼이 있을 때 마우스를 올리면 결과물 위에 어두운 오버레이를 깜
  const hoverOverlay =
    onChangeFile || representative ? (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-fill-layer-overlay ${hoverOnlyClass}`}
      />
    ) : null;

  const changeFileButton = onChangeFile ? (
    <div
      className={`absolute ${changeFileButtonPosition} z-10 flex w-[84px] items-center justify-center rounded-moaft-s bg-surface-light ${hoverOnlyClass}`}
    >
      <TextButton label="파일 변경" noUnderline onClick={onChangeFile} />
    </div>
  ) : null;

  const representativeControl = representative ? (
    <>
      <div
        className={`absolute left-moaft-padding-l top-moaft-padding-l z-10 ${hoverOnlyClass}`}
      >
        <CheckBox
          label="대표"
          inverse
          checked={representative.checked}
          onChange={representative.onChange}
        />
      </div>
    </>
  ) : null;

  // 결과물 영역의 공통 틀: 파일 종류와 상관없이 흰 배경으로 통일
  const rootClassName = `group relative flex h-full w-full items-center justify-center overflow-hidden rounded-moaft-m bg-surface-light ${className}`;

  if (!file) {
    return (
      <div className={rootClassName}>
        {src ? (
          onImageClick ? (
            <button
              type="button"
              aria-label="결과물 크게 보기"
              onClick={onImageClick}
              className="h-full w-full cursor-zoom-in"
            >
              <img src={src} alt={alt} className="size-full object-contain" />
            </button>
          ) : (
            <img src={src} alt={alt} className="size-full object-contain" />
          )
        ) : (
          <div className="flex size-full items-center justify-center">
            <p className="typo-ko-body-regular text-fg-neutral-description">
              미리볼 파일이 없어요.
            </p>
          </div>
        )}
        {hoverOverlay}
        {representativeControl}
        {changeFileButton}
      </div>
    );
  }

  const showFileDetails = variationType === "파일" || variationType === "텍스트";
  const link = textContent.trim();

  return (
    <div className={showFileDetails ? `${rootClassName} flex-col` : rootClassName}>
      {showFileDetails && previewKind !== "file" && (
        <div className="flex w-full shrink-0 flex-wrap items-center gap-moaft-gap-s border-b border-border-neutral-weak p-moaft-padding-m">
          <span className="min-w-0 flex-1 break-all">{file.name} · {formatFileSize(file.size)}</span>
          {previewSrc && <a href={previewSrc} download={file.name} className="underline">다운로드</a>}
        </div>
      )}
      {previewKind === "link" && (
        <div className="min-w-0 break-all p-moaft-padding-xl">
          {isWebUrl(link) ? (
            <a href={link} target="_blank" rel="noopener noreferrer" className="text-fg-accent-strong underline">{link}</a>
          ) : (
            <p>{isTextLoading ? "링크를 읽는 중..." : "유효한 링크를 미리 볼 수 없어요."}</p>
          )}
        </div>
      )}
      {previewKind === "image" &&
        previewSrc &&
        (onImageClick ? (
          <button
            type="button"
            aria-label="결과물 크게 보기"
            onClick={onImageClick}
            className="size-full cursor-zoom-in"
          >
            <img
              src={previewSrc}
              alt={alt}
              className="size-full object-contain"
            />
          </button>
        ) : (
          <img
            src={previewSrc}
            alt={alt}
            className="size-full object-contain"
          />
        ))}

      {previewKind === "video" && previewSrc && (
        <video
          src={previewSrc}
          controls
          className="size-full bg-black object-contain"
        >
          동영상을 재생할 수 없는 브라우저입니다.
        </video>
      )}

      {previewKind === "audio" && previewSrc && (
        <div className="flex w-full flex-col items-center gap-moaft-gap-m p-moaft-padding-xl">
          <p className="break-all text-center typo-ko-body-medium text-fg-neutral-title">
            {file.name}
          </p>
          <audio src={previewSrc} controls className="w-full" />
        </div>
      )}

      {previewKind === "pdf" && previewSrc && (
        <iframe
          src={previewSrc}
          title={`${file.name} 미리보기`}
          className="size-full border-0"
        />
      )}

      {previewKind === "text" && (
        <div className="flex size-full flex-col overflow-hidden">
          <pre
            onWheel={(event) => {
              event.currentTarget.scrollBy({
                top: event.deltaY,
                behavior: "auto",
              });
              event.stopPropagation();
            }}
            className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-words p-moaft-padding-l font-mono text-[13px] leading-5 text-fg-neutral-title"
          >
            {isTextLoading
              ? "파일을 읽는 중..."
              : textReadError
                ? "파일 내용을 미리 볼 수 없어요. 다운로드해서 확인해주세요."
                : textContent}
          </pre>
          {file.size > TEXT_PREVIEW_LIMIT && (
            <p className="shrink-0 border-t border-border-neutral-weak px-moaft-padding-l py-moaft-padding-s typo-ko-caption-regular text-fg-neutral-description">
              파일이 커서 앞부분만 미리 보여줘요.
            </p>
          )}
        </div>
      )}

      {previewKind === "file" && (
        <div className="flex max-w-full flex-col items-center gap-moaft-gap-m p-moaft-padding-xl text-center">
          <div className="flex max-w-full flex-col gap-moaft-gap-xs">
            <p className="break-all typo-ko-body-semibold text-fg-neutral-title">
              {file.name}
            </p>
            <p className="typo-ko-label-2-regular text-fg-neutral-description">
              {file.type || "일반 파일"} · {formatFileSize(file.size)}
            </p>
            <p className="typo-ko-caption-regular text-fg-neutral-description">
              브라우저에서 미리보기를 지원하지 않는 형식이에요.
            </p>
          </div>
          {previewSrc && (
            <a
              href={previewSrc}
              download={file.name}
              className="typo-ko-body-medium text-fg-accent-strong underline"
            >
              파일 다운로드
            </a>
          )}
        </div>
      )}

      {hoverOverlay}
      {representativeControl}
      {changeFileButton}
    </div>
  );
}
