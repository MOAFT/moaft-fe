import { Fragment } from "react";
import { Link } from "react-router-dom";
import iconForward from "../../assets/icons/icon-forward.svg";

type BreadcrumbProps = {
  type?: "step1" | "step2" | "step3";
  step1Label?: string;
  step2Label?: string;
  step3Label?: string;
  step1To?: string;
  step2To?: string;
  step3To?: string;
  onStep1Click?: () => void;
  onStep2Click?: () => void;
  onStep3Click?: () => void;
  className?: string;
};

export default function Breadcrumb({
  type = "step1",
  step1Label = "라벨",
  step2Label = "라벨",
  step3Label = "라벨",
  step1To,
  step2To,
  step3To,
  onStep1Click,
  onStep2Click,
  onStep3Click,
  className = "",
}: BreadcrumbProps) {
  const steps = [
    {
      type: "step1" as const,
      label: step1Label,
      to: step1To,
      onClick: onStep1Click,
    },
    {
      type: "step2" as const,
      label: step2Label,
      to: step2To,
      onClick: onStep2Click,
    },
    {
      type: "step3" as const,
      label: step3Label,
      to: step3To,
      onClick: onStep3Click,
    },
  ];

  const currentIndex = steps.findIndex(
    (step) => step.type === type,
  );

  return (
    <nav
      aria-label="진행 단계"
      className={`flex items-center gap-moaft-gap-s ${className}`}
    >
      {steps.map((step, index) => {
        const isCurrent = index === currentIndex;
        const isPrevious = index < currentIndex;

        const isDisabled =
          !isCurrent &&
          (!isPrevious || (!step.to && !step.onClick));

        const baseClass = `
          inline-flex h-[32px] shrink-0 items-center
          justify-center whitespace-nowrap rounded-moaft-s
          px-moaft-padding-s
        `;

        const stateClass = isCurrent
          ? "typo-ko-label-2-semibold bg-fill-primary-assistive text-fg-primary-default"
          : isDisabled
            ? "typo-ko-label-2-medium text-fg-neutral-weak"
            : "typo-ko-label-2-medium text-fg-neutral-description";

        const classNames = `${baseClass} ${stateClass}`;

        const interactiveClassNames = `
          ${classNames}
          cursor-pointer hover:bg-fill-state-hover
        `;

        return (
          <Fragment key={step.type}>
            {isCurrent ? (
              <span
                aria-current="step"
                className={`${classNames} hover:[background-image:linear-gradient(var(--color-fill-state-hover),var(--color-fill-state-hover))]`}
              >
                {step.label}
              </span>
            ) : !isDisabled && step.to ? (
              <Link
                to={step.to}
                className={interactiveClassNames}
              >
                {step.label}
              </Link>
            ) : (
              <button
                type="button"
                onClick={step.onClick}
                disabled={isDisabled}
                className={`border-0 bg-transparent ${
                  isDisabled
                    ? `${classNames} cursor-not-allowed`
                    : interactiveClassNames
                }`}
              >
                {step.label}
              </button>
            )}

            {index < steps.length - 1 && (
              <img
                src={iconForward}
                alt=""
                aria-hidden="true"
                className="size-[20px] shrink-0"
              />
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}