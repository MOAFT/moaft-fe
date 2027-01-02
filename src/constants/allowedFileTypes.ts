// 결과물 업로드 허용 형식 목록
// 허용 형식을 변경할 때는 이 파일만 수정하면 됩니다.

const IMAGE_EXTENSIONS        = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp"] as const;
const IMAGE_CONVERT_EXTENSIONS = [".heic", ".heif", ".tif", ".tiff"] as const;
const VECTOR_EXTENSIONS       = [".svg"] as const;
const VIDEO_EXTENSIONS        = [".mp4", ".webm", ".mov", ".m4v", ".avi", ".mkv"] as const;
const AUDIO_EXTENSIONS        = [".mp3", ".wav", ".m4a"] as const;
const DOCUMENT_EXTENSIONS     = [".pdf", ".txt", ".md", ".rtf", ".csv"] as const;
const OFFICE_EXTENSIONS       = [".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx", ".hwp", ".hwpx"] as const;
const MAC_EXTENSIONS          = [".pages", ".key", ".numbers"] as const;
const DESIGN_EXTENSIONS       = [".psd", ".ai", ".fig", ".sketch", ".xd"] as const;
const ARCHIVE_EXTENSIONS      = [".zip"] as const;
const CODE_EXTENSIONS         = [".html", ".htm", ".css", ".js", ".jsx", ".ts", ".tsx", ".json", ".py", ".java"] as const;

export const ALLOWED_FILE_EXTENSIONS = [
  ...IMAGE_EXTENSIONS,
  ...IMAGE_CONVERT_EXTENSIONS,
  ...VECTOR_EXTENSIONS,
  ...VIDEO_EXTENSIONS,
  ...AUDIO_EXTENSIONS,
  ...DOCUMENT_EXTENSIONS,
  ...OFFICE_EXTENSIONS,
  ...MAC_EXTENSIONS,
  ...DESIGN_EXTENSIONS,
  ...ARCHIVE_EXTENSIONS,
  ...CODE_EXTENSIONS,
] as const;

// <input accept> 속성 및 UploadZone accept prop에 사용
export const ALLOWED_FILE_ACCEPT = ALLOWED_FILE_EXTENSIONS.join(",");

// 텍스트·링크는 앱 내부에서 만들어지는 파일이므로 항상 허용
const INTERNAL_MIME_TYPES = ["text/plain", "text/uri-list"];

export function isAllowedFile(file: File): boolean {
  if (INTERNAL_MIME_TYPES.includes(file.type)) return true;
  const name = file.name.toLowerCase();
  return ALLOWED_FILE_EXTENSIONS.some((ext) => name.endsWith(ext));
}
