import type { DragEvent, Ref } from "react";

import Badge from "../ui/Badge";
import Handle from "../ui/Handle";
import IconButton from "../ui/IconButton";

import iconCheckRound from "../../assets/icons/IconCheckRound.svg";
import iconTrash from "../../assets/icons/IconTrash.svg";
import iconEmptyMark from "../../assets/icons/IconEmptyMark.svg";

type StepListItemProps = {
  title?: string;
  description?: string;
  placeholder?: string;
  type?: "view" | "edit";
  state?: "default" | "hover";
  status?: "filled" | "empty";
  active?: boolean;
  final?: boolean;
  chip?: boolean;
  stepNumber?: number;
  showNumber?: boolean;
  badge?: boolean;
  badgeLabel?: string;
  showCheckmark?: boolean;
  showEmptyMark?: boolean;
  checked?: boolean;
  handle?: boolean;
  trailingAction?: boolean;
  thumbnailSrc?: string;
  onClick?: () => void;
  onDelete?: () => void;
  onDragStart?: (event: DragEvent<HTMLButtonElement>) => void;
  className?: string;
  sortableHandleRef?: Ref<HTMLButtonElement>;
  sortableItemRef?: Ref<HTMLDivElement>;
};

export default function StepListItem({
  title,
  description = "사용 도구",
  placeholder = "이름을 추려내지 못했어요",
  type = "view",
  state = "default",
  status = "filled",
  active = false,
  final = false,
  chip = false,
  stepNumber = 2,
  showNumber = true,
  badge = true,
  badgeLabel = "후보 2개",
  showCheckmark = true,
  showEmptyMark = false,
  checked = true,
  handle = true,
  trailingAction = true,
  thumbnailSrc,
  onClick,
  onDelete,
  onDragStart,
  className = "",
  sortableHandleRef,
  sortableItemRef,
}: StepListItemProps) {
  const isEdit = type === "edit" && !final;
  const isEmpty = status === "empty" && !final;
  const isChip = chip && !final;

  const displayTitle = isEmpty
    ? placeholder
    : (title ?? (final ? "최종 결과물" : "단계/변화 이름"));

  const stateClass = active
    ? `
      bg-fill-primary-assistive
      ring-border-primary-default
      hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]
      ${
        state === "hover"
          ? "shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]"
          : ""
      }
    `
    : `
      bg-fill-tertiary-inverse
      ${
        state === "hover"
          ? "ring-border-primary-weak"
          : "ring-border-neutral-weak"
      }
      hover:ring-border-primary-weak
    `;

  const layoutClass = isChip
    ? `
      h-11 w-[148px] shrink-0
      px-moaft-padding-m py-moaft-padding-s
      ${isEdit ? "gap-moaft-gap-s" : "gap-moaft-gap-xs"}
    `
    : `
      min-h-[72px] w-full
      ${
        final
          ? "gap-moaft-gap-xs px-moaft-padding-s py-moaft-padding-s"
          : isEdit
            ? "gap-moaft-gap-s p-moaft-padding-m"
            : "gap-moaft-gap-xs p-moaft-padding-m"
      }
    `;

  const content = (
    <>
      <div
        className={`
          flex min-w-0 flex-1
          ${
            final
              ? "items-center gap-moaft-gap-m"
              : isChip
                ? "items-center gap-moaft-gap-s"
                : "items-start gap-moaft-gap-s"
          }
        `}
      >
        {final ? (
          <div className="size-[60px] shrink-0 overflow-hidden rounded-moaft-s bg-surface-subtle ring-1 ring-inset ring-border-neutral-weak">
            {thumbnailSrc && (
              <img
                src={thumbnailSrc}
                alt=""
                draggable={false}
                className="size-full object-cover"
              />
            )}
          </div>
        ) : (
          showNumber && (
            <span
              className={`
                flex size-6 shrink-0
                items-center justify-center
                rounded-moaft-s
                typo-ko-body-semibold
                text-fg-neutral-title
                ${
                  active
                    ? "bg-fill-tertiary-inverse"
                    : "bg-fill-primary-assistive"
                }
              `}
            >
              {stepNumber}
            </span>
          )
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-moaft-gap-xs text-left">
          <span
            title={displayTitle}
            className={`
              truncate typo-ko-body-medium
              ${isEmpty ? "text-fg-neutral-weak" : "text-fg-neutral-title"}
            `}
          >
            {displayTitle}
          </span>

          {!isChip && (
            <span className="truncate typo-ko-label-2-regular text-fg-neutral-description">
              {description}
            </span>
          )}
        </div>
      </div>

      {!final && !isEdit && !isChip && badge && (
        <Badge
          label={badgeLabel}
          type="subtle"
          size="S"
          leadingIcon={false}
        />
      )}

      {!final && !isEdit && showCheckmark && (
        <span
          role="img"
          aria-label={checked ? "선택 완료" : "미선택"}
          className="relative flex size-6 shrink-0 items-center justify-center"
        >
          <span
            className={`
              size-[18px] rounded-full
              ${checked ? "bg-fg-primary-default" : "bg-fg-neutral-inverse"}
            `}
          />

          <span
            className={`
              absolute inset-0
              ${
                checked
                  ? "bg-fill-primary-assistive"
                  : "bg-fill-tertiary-assistive"
              }
            `}
            style={{
              maskImage: `url("${iconCheckRound}")`,
              maskSize: "contain",
              maskRepeat: "no-repeat",
              maskPosition: "center",
            }}
          />
        </span>
      )}
    </>
  );

  return (
    <div
      ref={sortableItemRef}
      className={`
        group relative flex
        items-center overflow-hidden rounded-moaft-m
        ring-1 ring-inset
        ${layoutClass}
        ${stateClass}
        ${className}
      `}
    >
      {onClick ? (
        <button
          type="button"
          aria-pressed={active}
          onClick={onClick}
          className="
            flex min-w-0 flex-1 items-center
            gap-moaft-gap-xs text-left
            cursor-pointer rounded-moaft-s
            focus-visible:outline-2
            focus-visible:outline-border-primary-default
          "
        >
          {content}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-moaft-gap-xs">
          {content}
        </div>
      )}

      {isEdit && showEmptyMark && (
        <img
          src={iconEmptyMark}
          alt="비어 있는 항목 있음"
          className="size-5 shrink-0"
        />
      )}

      {isEdit && !isChip && trailingAction && (
        <div
          className={`
            shrink-0
            ${
              state === "hover"
                ? "opacity-100"
                : "opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto [@media(hover:none)]:opacity-100 [@media(hover:none)]:pointer-events-auto"
            }
          `}
        >
          <IconButton
            size="S"
            ariaLabel={`${displayTitle} 삭제`}
            icon={<img src={iconTrash} alt="" />}
            onClick={onDelete}
            disabled={!onDelete}
          />
        </div>
      )}

      {!final && !isChip && handle && (
        sortableHandleRef || onDragStart ? (
          <button
            type="button"
            aria-label={`${stepNumber}단계 ${displayTitle} 순서 변경`}
            ref={sortableHandleRef}
            draggable={Boolean(onDragStart)}
            onDragStart={onDragStart}
            className="flex h-5 w-[10px] shrink-0 cursor-grab items-center justify-center focus-visible:outline-2 active:cursor-grabbing"
          >
            <Handle className="rotate-90" />
          </button>
        ) : (
          <span className="flex h-5 w-[10px] shrink-0 items-center justify-center">
            <Handle className="rotate-90" />
          </span>
        )
      )}
    </div>
  );
}