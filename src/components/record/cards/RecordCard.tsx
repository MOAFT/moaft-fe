import Badge from "../../ui/Badge";
import IconButton from "../../ui/IconButton";

import iconBookmark from "../../../assets/icons/IconBookmark.svg";
import iconCheck from "../../../assets/icons/IconCheck.svg";
import iconClose from "../../../assets/icons/IconClose.svg";
import iconViewOff from "../../../assets/icons/IconView-off.svg";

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
  unavailable?: boolean;
  selection?: { selected: boolean; onToggle: () => void };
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
  unavailable = false,
  selection,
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
  const isUnavailable = isShared && unavailable;
  const isHover = state === "hover";
  const cardSelection = isUnavailable ? undefined : selection;
  const actionIcon = cardSelection
    ? (cardSelection.selected ? iconClose : iconCheck)
    : iconBookmark;
  const actionLabel = cardSelection
    ? `${title} ${cardSelection.selected ? "선택 해제" : "선택"}`
    : `${title || "열람 불가 기록"} 북마크`;
  const onAction = cardSelection?.onToggle ?? onBookmark;

  // hover 상태에서만 보이는 요소 (터치 기기에서는 항상 보임)
  const hoverOnlyClass = isHover
    ? "opacity-100"
    : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100";

  return (
    <article
      className={`
        group relative flex flex-col items-start gap-moaft-gap-m
        rounded-moaft-m p-moaft-padding-m
        transition-shadow duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] motion-reduce:transition-none
        ${CARD_WIDTH_CLASS}
        ${isShared ? "bg-fill-tertiary-inverse" : "bg-surface-light"}
        hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]
        ${isHover ? "shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]" : ""}
        ${className}
      `}
    >
      {onClick && !isUnavailable && (
        <button
          type="button"
          aria-label={`${title} 기록 열기`}
          onClick={onClick}
          className="absolute inset-0 z-10 cursor-pointer rounded-moaft-m focus-visible:outline-2 focus-visible:outline-border-primary-default"
        />
      )}

      <div className={`relative h-[200px] w-full shrink-0 overflow-hidden rounded-moaft-s ${isUnavailable ? "bg-gray-50" : "bg-surface-subtle"}`}>
        {isUnavailable ? (
          <div className={`absolute left-1/2 top-1/2 flex size-[42px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-moaft-full ${isHover ? "bg-gray-200" : "bg-gray-100 group-hover:bg-gray-200 group-focus-within:bg-gray-200"}`}>
            <span aria-hidden="true" className="size-6 bg-fg-neutral-weak" style={{ mask: `url("${iconViewOff}") center / contain no-repeat` }} />
          </div>
        ) : thumbnailSrc && (
          <img
            src={thumbnailSrc}
            alt=""
            draggable={false}
            className="block size-full object-cover"
          />
        )}

        {!isUnavailable && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 bg-fill-state-hover transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] motion-reduce:transition-none ${
              isHover ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
            }`}
          />
        )}

        <div
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-moaft-gap-s px-moaft-padding-s py-moaft-padding-m transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] motion-reduce:transition-none ${hoverOnlyClass}`}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-moaft-gap-xs">
            {!isUnavailable && statusLabel && (
              <Badge label={statusLabel} type="solid" size="S" leadingIcon={false} />
            )}
            {!isUnavailable && categoryLabel && (
              <Badge label={categoryLabel} type="subtle" size="S" leadingIcon={false} />
            )}
          </div>

          {/* 공유 기록은 북마크, 참조 기록은 선택·해제 버튼을 표시 */}
          {(isShared || cardSelection) && (
            <div
              className={`shrink-0 ${isUnavailable || cardSelection ? "" : "[&_button]:bg-fill-tertiary-default!"} ${
                isHover
                  ? "pointer-events-auto"
                  : "group-hover:pointer-events-auto group-focus-within:pointer-events-auto [@media(hover:none)]:pointer-events-auto"
              }`}
            >
              <IconButton
                icon={<img src={actionIcon} alt="" />}
                variant="fill"
                size="L"
                ariaLabel={actionLabel}
                onClick={onAction}
                disabled={!onAction}
              />
            </div>
          )}
        </div>
      </div>

      {isUnavailable ? (
        <div className="flex w-full min-w-0 flex-col">
          <p className="typo-ko-body-semibold text-fg-neutral-caption">[열람 불가 기록]</p>
          <p className="typo-ko-label-2-regular text-fg-neutral-weak">원본이 비공개되거나 삭제되었어요.</p>
        </div>
      ) : isShared ? (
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
