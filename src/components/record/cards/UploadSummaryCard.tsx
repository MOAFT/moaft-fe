import type { ReactNode } from "react";

import ResultFilePreview from "../ResultFilePreview";
import masterSymbol from "../../../assets/icons/MasterSymbol.svg";

export type UploadSummary = {
  title: string; // 기록 제목
  stepCount: number; // 최종 결과물을 제외한 단계 수
  resultType: string; // 결과물 유형. 비어 있으면 '파일'로 표시
  date: string; // 표시할 날짜 문구
  resultFile?: File; // 최종 결과물 파일
  resultSrc?: string; // 파일이 없을 때 사용할 결과물 이미지 주소
};

type UploadSummaryCardProps = {
  summary: UploadSummary;
  className?: string; // 카드 배경 등 추가 스타일
  children?: ReactNode; // 구분선 아래에 표시할 내용 (공유 링크, 오류 코드 등)
};

// 업로드 완료·실패 모달에서 함께 쓰는 기록 요약 카드
export default function UploadSummaryCard({
  summary,
  className = "bg-fill-tertiary-assistive",
  children,
}: UploadSummaryCardProps) {
  const { title, stepCount, resultType, date, resultFile, resultSrc } = summary;

  return (
    <div
      className={`flex flex-col gap-moaft-gap-m rounded-moaft-m p-moaft-padding-l ${className}`}
    >
      <div className="flex items-center gap-moaft-gap-m">
        <div className="size-[60px] shrink-0 overflow-hidden rounded-moaft-s bg-surface-light">
          {resultFile || resultSrc ? (
            <ResultFilePreview
              file={resultFile}
              src={resultFile ? undefined : resultSrc}
              alt={`${title} 결과물`}
              className="h-full w-full"
            />
          ) : (
            <img
              src={masterSymbol}
              alt=""
              className="size-full object-contain p-moaft-padding-m"
            />
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-moaft-gap-xs">
          <p className="typo-ko-body-semibold text-fg-neutral-title">{title}</p>
          <p className="typo-ko-label-2-regular text-fg-neutral-description">
            단계 {stepCount}개 · 결과물 {resultType || "파일"} · {date}
          </p>
        </div>
      </div>

      {children && (
        <>
          <div className="border-t border-border-neutral-default" />
          {children}
        </>
      )}
    </div>
  );
}
