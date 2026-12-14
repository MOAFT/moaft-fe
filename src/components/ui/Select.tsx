
import { useEffect, useId, useRef, useState } from "react";

import TagChip from "./TagChip";
import SelectMenu from "./SelectMenu";
import SelectOption from "./SelectOption";

import iconDown from "../../assets/icons/IconDown.svg";

type Option = {
  label: string;
  value: string;
  disabled?: boolean;
};

type SelectProps = {
  options: Option[];
  label?: string;
  placeholder?: string;
  caption?: string;
  errorMessage?: string;
  showLabel?: boolean;
  showCaption?: boolean;
  disabled?: boolean;
  className?: string;
} & (
  | {
      selection?: "single";
      value: string | null;
      onChange: (value: string) => void;
    }
  | {
      selection: "multiple";
      value: string[];
      onChange: (value: string[]) => void;
    }
);

export default function Select(props: SelectProps) {
  const {
    options,
    label,
    placeholder = "옵션을 선택하세요",
    caption,
    errorMessage,
    showLabel = true,
    showCaption = true,
    disabled = false,
    className = "",
  } = props;

  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  const multiple = props.selection === "multiple";
  const open = isOpen && !disabled;

  const selectedValues =
    props.selection === "multiple"
      ? props.value
      : props.value === null
        ? []
        : [props.value];

  const getLabel = (value: string) =>
    options.find((option) => option.value === value)?.label ?? value;

  useEffect(() => {
    const handleOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, []);

  const handleSelect = (option: Option) => {
    if (disabled || option.disabled) return;

    if (props.selection === "multiple") {
      props.onChange(
        props.value.includes(option.value)
          ? props.value.filter((value) => value !== option.value)
          : [...props.value, option.value]
      );
    } else {
      props.onChange(option.value);
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  const handleRemove = (value: string) => {
    if (!disabled && props.selection === "multiple") {
      props.onChange(
        props.value.filter((item) => item !== value)
      );
    }
  };

  const borderClass = disabled
    ? "border-border-neutral-weak"
    : errorMessage
      ? "border-border-system-error"
      : open
        ? "border-border-primary-default"
        : "border-border-neutral-default";

  const valueClass = disabled
    ? "text-fg-neutral-weak"
    : selectedValues.length === 0
      ? "text-fg-neutral-caption"
      : "text-fg-neutral-title";

  return (
    <div
      ref={containerRef}
      className={`flex w-full flex-col gap-moaft-gap-s ${className}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          setIsOpen(false);
          triggerRef.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setIsOpen(false);
        }
      }}
    >
      {showLabel && label && (
        <label
          htmlFor={`${id}-trigger`}
          className={`typo-ko-label-2-medium ${
            disabled
              ? "text-fg-neutral-weak"
              : "text-fg-neutral-title"
          }`}
        >
          {label}
        </label>
      )}

      <div className="relative w-full">
        <div
          className={`
            relative flex min-h-[52px] w-full
            items-center gap-moaft-gap-s
            rounded-moaft-m border bg-surface-light
            px-moaft-padding-m py-moaft-padding-s
            ${borderClass}
            ${
              disabled
                ? "cursor-not-allowed shadow-[inset_0_0_0_9999px_var(--color-fill-state-disabled)]"
                : open
                  ? ""
                  : "hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]"
            }
          `}
        >
          {/* 드롭다운을 여는 트리거 */}
          <button
            ref={triggerRef}
            id={`${id}-trigger`}
            type="button"
            disabled={disabled}
            aria-expanded={open}
            aria-controls={open ? `${id}-options` : undefined}
            aria-invalid={Boolean(errorMessage)}
            aria-describedby={
              showCaption && (errorMessage || caption)
                ? `${id}-caption`
                : undefined
            }
            aria-label={`${label ?? placeholder}: ${
              selectedValues.length
                ? selectedValues.map(getLabel).join(", ")
                : placeholder
            }`}
            onClick={() => setIsOpen((prev) => !prev)}
            className="
              absolute inset-0 rounded-moaft-m
              cursor-pointer disabled:cursor-not-allowed
              focus-visible:outline-2
              focus-visible:outline-border-primary-default
            "
          />

          {/* 선택값 또는 placeholder */}
          <div className="pointer-events-none relative flex min-w-0 flex-1 flex-wrap items-center gap-x-moaft-gap-s gap-y-moaft-gap-xs">
            {multiple && selectedValues.length > 0 ? (
              selectedValues.map((value) => (
                <TagChip
                  key={value}
                  label={getLabel(value)}
                  style="neutral"
                  removeButton
                  onRemove={
                    disabled ? undefined : () => handleRemove(value)
                  }
                  className={
                    disabled
                      ? "opacity-40"
                      : "[&_button]:pointer-events-auto"
                  }
                />
              ))
            ) : (
              <span
                className={`min-w-0 truncate typo-ko-body-regular ${valueClass}`}
              >
                {selectedValues.length
                  ? getLabel(selectedValues[0])
                  : placeholder}
              </span>
            )}
          </div>

          <span
            aria-hidden="true"
            className={`
              pointer-events-none relative size-5 shrink-0
              ${
                disabled
                  ? "bg-fg-neutral-weak"
                  : "bg-fg-neutral-description"
              }
              ${open ? "rotate-180" : ""}
            `}
            style={{
              maskImage: `url("${iconDown}")`,
              maskSize: "contain",
              maskRepeat: "no-repeat",
              maskPosition: "center",
            }}
          />
        </div>

        {open && (
          <div
            id={`${id}-options`}
            className="absolute left-0 top-full z-20 mt-1 w-full"
          >
            <SelectMenu
              className="w-full!"
              state={options.length ? "default" : "empty"}
            >
              {options.map((option) => (
                <SelectOption
                  key={option.value}
                  label={option.label}
                  state={
                    option.disabled
                      ? "disabled"
                      : selectedValues.includes(option.value)
                        ? "selected"
                        : "default"
                  }
                  onClick={() => handleSelect(option)}
                />
              ))}
            </SelectMenu>
          </div>
        )}
      </div>

      {showCaption && (errorMessage || caption) && (
        <p
          id={`${id}-caption`}
          className={`typo-ko-caption-regular ${
            disabled
              ? "text-fg-neutral-weak"
              : errorMessage
                ? "text-fg-system-strong"
                : "text-fg-neutral-description"
          }`}
        >
          {errorMessage || caption}
        </p>
      )}
    </div>
  );
}
