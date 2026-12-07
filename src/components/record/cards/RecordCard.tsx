import Badge from "../../ui/Badge";
import IconButton from "../../ui/IconButton";

import iconBookmark from "../../../assets/icons/IconBookmark.svg";

type RecordCardProps = {
  title?: string; // 작업 제목 (loading에서는 쓰지 않음)
  date?: string; // 2026.11.20 형식
  authorId?: string; // shared에서 'by @아이디'로 표시
  thumbnailSrc?: string;
  type?: "personal" | "shared" | "loading"; // 내 기록 / 다른 사람 기록 / 불러오는 중
  state?: "default" | "hover"; // hover: 마우스를 올리지 않아도 hover 모양으로 고정 (선택 표시 등)
  statusLabel?: string;
  categoryLabel?: string;
  onClick?: () => void;
  onBookmark?: () => void; // shared에서 북마크 버튼 클릭 시 실행
  className?: string;
};

// 카드 너비: 300~400px 안에서 부모 컨테이너의 가용 너비를 카드끼리 균등하게 나눠 가짐
// - flex 줄에 넣으면 남는 너비를 똑같이 나누고(flex-1), 300px보다 좁아지면 넘치거나 줄바꿈됨
// - grid 칸에 넣으면 칸 너비를 채우되 400px을 넘지 않음
const CARD_WIDTH_CLASS = "w-full min-w-[300px] max-w-[400px] flex-1 basis-0";

// 기록 목록에서 쓰는 기록 카드
export default function RecordCard({
  title = "",
  date = "",
  authorId,
  thumbnailSrc,
  type = "personal",
  state = "default",
  statusLabel = "Progress",
  categoryLabel = "이미지",
  onClick,
  onBookmark,
  className = "",
}: RecordCardProps) {
  // 불러오는 중: 썸네일·제목·날짜 자리만 회색으로 표시
  if (type === "loading") {
    return (
      <div
        aria-hidden="true"
        className={`flex flex-col items-start gap-moaft-gap-m overflow-hidden p-moaft-padding-m ${CARD_WIDTH_CLASS} ${className}`}
      >
        <div className="h-[200px] w-full rounded-moaft-m bg-surface-subtle" />
        <div className="h-5 w-full rounded-moaft-m bg-surface-subtle" />
        <div className="h-4 w-[120px] rounded-moaft-m bg-surface-subtle" />
      </div>
    );
  }

  const isShared = type === "shared";
  const isHover = state === "hover";

  // hover 상태에서만 보이는 요소 (터치 기기에서는 항상 보임)
  const hoverOnlyClass = isHover
    ? "opacity-100"
    : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100";

  return (
    <article
      className={`
        group relative flex flex-col items-start gap-moaft-gap-m
        rounded-moaft-m p-moaft-padding-m
        ${CARD_WIDTH_CLASS}
        ${isShared ? "bg-fill-tertiary-inverse" : "bg-surface-light"}
        hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]
        ${isHover ? "shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]" : ""}
        ${className}
      `}
    >
      {onClick && (
        <button
          type="button"
          aria-label={`${title} 기록 열기`}
          onClick={onClick}
          className="absolute inset-0 z-10 cursor-pointer rounded-moaft-m focus-visible:outline-2 focus-visible:outline-border-primary-default"
        />
      )}

      <div className="relative h-[200px] w-full shrink-0 overflow-hidden rounded-moaft-s bg-surface-subtle">
        {thumbnailSrc && (
          <img
            src={thumbnailSrc}
            alt=""
            draggable={false}
            className="block size-full object-cover"
          />
        )}

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-fill-state-hover ${
            isHover ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
          }`}
        />

        <div
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-moaft-gap-s px-moaft-padding-s py-moaft-padding-m ${hoverOnlyClass}`}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-moaft-gap-xs">
            {statusLabel && (
              <Badge label={statusLabel} type="solid" size="S" leadingIcon={false} />
            )}
            {categoryLabel && (
              <Badge label={categoryLabel} type="subtle" size="S" leadingIcon={false} />
            )}
          </div>

          {/* 북마크는 다른 사람 기록에만 표시 */}
          {isShared && (
            <div
              className={`shrink-0 [&_button]:bg-fill-tertiary-default! ${
                isHover
                  ? "pointer-events-auto"
                  : "group-hover:pointer-events-auto group-focus-within:pointer-events-auto [@media(hover:none)]:pointer-events-auto"
              }`}
            >
              <IconButton
                icon={<img src={iconBookmark} alt="" />}
                variant="fill"
                size="L"
                ariaLabel={`${title} 북마크`}
                onClick={onBookmark}
                disabled={!onBookmark}
              />
            </div>
          )}
        </div>
      </div>

      {isShared ? (
        <div className="flex w-full min-w-0 flex-col">
          <p title={title} className="truncate typo-ko-body-semibold text-fg-neutral-title">
            {title}
          </p>
          <div className="flex w-full items-center gap-moaft-gap-s text-fg-neutral-description">
            <p className="min-w-0 flex-1 truncate typo-eng-label-2-regular">
              {authorId ? `by @${authorId}` : ""}
            </p>
            <p className="shrink-0 whitespace-nowrap text-right typo-ko-label-2-regular">
              {date}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex w-full items-end justify-between gap-moaft-gap-s">
          <p title={title} className="min-w-0 flex-1 truncate typo-ko-body-semibold text-fg-neutral-title">
            {title}
          </p>
          <p className="shrink-0 whitespace-nowrap text-right typo-ko-label-2-regular text-fg-neutral-description">
            {date}
          </p>
        </div>
      )}
    </article>
  );
}
