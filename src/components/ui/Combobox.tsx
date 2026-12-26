
import { useEffect, useId, useRef, useState } from "react";

import TagChip from "./TagChip";
import SelectMenu from "./SelectMenu";
import SelectOption from "./SelectOption";

type Option = {
  label: string;
  value: string;
  disabled?: boolean;
};

type ComboboxProps = {
  options: Option[];
  label?: string;
  placeholder?: string;
  caption?: string;
  errorMessage?: string;
  showLabel?: boolean;
  showCaption?: boolean;
  disabled?: boolean;
  className?: string;
  freeEntry?: boolean; // 매칭 결과 없을 때 입력값을 직접 옵션으로 등록 가능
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

export default function Combobox(props: ComboboxProps) {
  const {
    options,
    label,
    placeholder = "옵션을 검색하세요",
    caption,
    errorMessage,
    showLabel = true,
    showCaption = true,
    disabled = false,
    className = "",
    freeEntry = false,
  } = props;

  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  const multiple = props.selection === "multiple";
  const open = isOpen && !disabled;

  const selectedValues =
    props.selection === "multiple" ? props.value : [];

  const inputValue =
    props.selection === "multiple"
      ? search
      : props.value ?? "";

  const getLabel = (value: string) =>
    options.find((option) => option.value === value)?.label ?? value;

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(
      inputValue.trim().toLowerCase()
    )
  );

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

  const handleInputChange = (value: string) => {
    if (disabled) return;

    if (props.selection === "multiple") {
      setSearch(value);
    } else {
      props.onChange(value);
    }

    setIsOpen(true);
  };

  const handleSelect = (option: Option) => {
    if (disabled || option.disabled) return;

    if (props.selection === "multiple") {
      props.onChange(
        props.value.includes(option.value)
          ? props.value.filter((value) => value !== option.value)
          : [...props.value, option.value]
      );

      setSearch("");
      inputRef.current?.focus();
      setIsOpen(true);
    } else {
      props.onChange(option.label);
      inputRef.current?.focus();
      setIsOpen(false);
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
      : "border-border-neutral-default focus-within:border-border-primary-default";

  return (
    <div
      ref={containerRef}
      className={`flex w-full flex-col gap-moaft-gap-s ${className}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          inputRef.current?.focus();
          setIsOpen(false);
        }
      }}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setIsOpen(false);
        }
      }}
    >
      {showLabel && label && (
        <label
          htmlFor={`${id}-input`}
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
            flex h-[52px] w-full items-center gap-moaft-gap-s
            rounded-moaft-m border bg-surface-light
            px-moaft-padding-m py-moaft-padding-s
            ${borderClass}
            ${
              disabled
                ? "cursor-not-allowed shadow-[inset_0_0_0_9999px_var(--color-fill-state-disabled)]"
                : "cursor-text hover:not-focus-within:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)]"
            }
          `}
          onClick={(event) => {
            if (
              !disabled &&
              event.target === event.currentTarget
            ) {
              inputRef.current?.focus();
              setIsOpen(true);
            }
          }}
        >
          {multiple && selectedValues.length > 0 && (
            <div className="flex min-w-0 gap-moaft-gap-s overflow-x-auto [scrollbar-width:none]">
              {selectedValues.map((value) => (
                <TagChip
                  key={value}
                  label={getLabel(value)}
                  style="neutral"
                  removeButton
                  onRemove={
                    disabled ? undefined : () => handleRemove(value)
                  }
                  className={disabled ? "opacity-40" : ""}
                />
              ))}
            </div>
          )}

          <input
            ref={inputRef}
            id={`${id}-input`}
            type="text"
            autoComplete="off"
            value={inputValue}
            disabled={disabled}
            aria-label={label ?? placeholder}
            aria-invalid={Boolean(errorMessage)}
            aria-controls={open ? `${id}-options` : undefined}
            aria-describedby={
              showCaption && (errorMessage || caption)
                ? `${id}-caption`
                : undefined
            }
            placeholder={
              multiple && selectedValues.length > 0
                ? ""
                : placeholder
            }
            onFocus={() => setIsOpen(true)}
            onClick={() => setIsOpen(true)}
            onChange={(event) =>
              handleInputChange(event.currentTarget.value)
            }
            className={`
              min-w-[60px] flex-1
              border-0 bg-transparent p-0
              typo-ko-body-regular
              text-fg-neutral-title
              placeholder:text-fg-neutral-caption
              focus:outline-none
              disabled:cursor-not-allowed
              disabled:text-fg-neutral-weak
              disabled:placeholder:text-fg-neutral-weak
            `}
          />
        </div>

        {open && (
          <div
            id={`${id}-options`}
            className="absolute left-0 top-full z-20 mt-1 w-full"
            onMouseDown={(event) => {
              // 옵션 선택 전에 입력창의 포커스가 해제되는 것을 방지
              if (
                event.target instanceof Element &&
                event.target.closest("button")
              ) {
                event.preventDefault();
              }
            }}
          >
            {(() => {
              const trimmedSearch = inputValue.trim();
              const showFreeEntry =
                freeEntry &&
                trimmedSearch.length > 0 &&
                filteredOptions.length === 0 &&
                !(multiple && selectedValues.includes(trimmedSearch));

              return (
                <SelectMenu
                  className="w-full!"
                  state={
                    filteredOptions.length || showFreeEntry ? "default" : "empty"
                  }
                >
                  {filteredOptions.map((option) => (
                    <SelectOption
                      key={option.value}
                      label={option.label}
                      state={
                        option.disabled
                          ? "disabled"
                          : (
                              multiple
                                ? selectedValues.includes(option.value)
                                : inputValue === option.label
                            )
                          ? "selected"
                          : "default"
                      }
                      onClick={() => handleSelect(option)}
                    />
                  ))}
                  {showFreeEntry && (
                    <SelectOption
                      label={trimmedSearch}
                      state="default"
                      onClick={() => {
                        if (props.selection === "multiple") {
                          props.onChange([...props.value, trimmedSearch]);
                          setSearch("");
                          inputRef.current?.focus();
                          setIsOpen(true);
                        } else {
                          props.onChange(trimmedSearch);
                          inputRef.current?.focus();
                          setIsOpen(false);
                        }
                      }}
                    />
                  )}
                </SelectMenu>
              );
            })()}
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
