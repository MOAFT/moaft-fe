import { useEffect, useState } from "react";
import { Lottie } from "lottie-react";
import spinnerAnimation from "../../assets/animations/spinner.json";
import iconCheck from "../../assets/icons/IconCheck.svg";
import iconOffline from "../../assets/icons/IconOffline.svg";

type AutoSaveIndicatorProps = {
  status: "saving" | "saved" | null; // 현재 저장 상태
  savedAtText: string; // 저장 시각을 불러오기 전 표시할 문구
  isOffline?: boolean; // 브라우저의 오프라인 여부
};

function getRelativeSavedAtText(savedAt: number, now: number) {
  const elapsedMinutes = Math.floor((now - savedAt) / 60_000);

  if (elapsedMinutes < 1) return "마지막 저장: 방금";
  if (elapsedMinutes < 60) return `마지막 저장: ${elapsedMinutes}분 전`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `마지막 저장: ${elapsedHours}시간 전`;

  const elapsedDays = Math.floor(elapsedHours / 24);
  return `마지막 저장: ${elapsedDays}일 전`;
}

export default function AutoSaveIndicator({
  status,
  savedAtText,
  isOffline = false,
}: AutoSaveIndicatorProps) {
  const isSaving = status === "saving";
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (status !== "saved") return;

    const currentTime = Date.now();
    setSavedAt(currentTime);
    setNow(currentTime);
  }, [status]);

  useEffect(() => {
    if (status !== "saved" || savedAt === null) return;

    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 30_000);

    return () => window.clearInterval(intervalId);
  }, [status, savedAt]);

  // 온라인이고 아직 저장한 적이 없으면 표시할 상태가 없음
  if (!isOffline && status === null) return null;

  const savedTimeLabel =
    savedAt === null ? savedAtText : getRelativeSavedAtText(savedAt, now);

  return (
    <div
      className="flex shrink-0 items-center justify-end gap-moaft-gap-xs text-fg-neutral-weak"
      aria-live="polite"
    >
      {isOffline ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 shrink-0 bg-current"
          style={{ mask: `url("${iconOffline}") center / contain no-repeat` }}
        />
      ) : isSaving ? (
        <span className="h-4 w-4 shrink-0" aria-hidden="true">
          <Lottie
            src={spinnerAnimation}
            autoplay
            loop
            style={{ width: "100%", height: "100%" }}
          />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="h-4 w-4 shrink-0 bg-current"
          style={{
            mask: `url("${iconCheck}") center / contain no-repeat`,
            WebkitMask: `url("${iconCheck}") center / contain no-repeat`,
          }}
        />
      )}

      <p className="typo-ko-caption-medium">
        {isOffline ? "오프라인 상태입니다" : isSaving ? "저장 중..." : savedTimeLabel}
      </p>
    </div>
  );
}
