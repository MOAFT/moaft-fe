import SegmentControlItem from "./SegmentControlItem";

type SegmentOption<T extends string> = {
  label: string;
  value: T;
  disabled?: boolean;
};

type SegmentControlProps<T extends string> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  disabled?: boolean;
  className?: string;
};

export default function SegmentControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  disabled = false,
  className = "",
}: SegmentControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`
        flex w-full max-w-[343px]
        items-center gap-moaft-gap-xs
        rounded-moaft-m
        bg-fill-tertiary-assistive
        px-moaft-padding-s py-moaft-padding-xs
        ${className}
      `}
    >
      {options.map((option) => (
        <SegmentControlItem
          key={option.value}
          label={option.label}
          selected={value === option.value}
          disabled={disabled || option.disabled}
          onClick={() => onChange(option.value)}
        />
      ))}
    </div>
  );
}