import { useEffect, useId, useRef, useState } from "react";

type ProcessWorkDescriptionProps = {
  value?: string;
};

export default function ProcessWorkDescription({ value }: ProcessWorkDescriptionProps) {
  const descriptionId = useId();
  const textRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  useEffect(() => {
    const element = textRef.current;
    if (!element) return;

    const measure = () => setHasOverflow(element.scrollHeight > 40);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [value, expanded]);

  if (!value?.trim()) return null;

  return (
    <div className="relative mt-moaft-gap-l">
      <p
        id={descriptionId}
        ref={textRef}
        className={`whitespace-pre-wrap break-words typo-ko-label-2-regular text-fg-neutral-description ${expanded ? "" : "line-clamp-2"}`}
      >
        {value}
        {hasOverflow && expanded && (
          <button
            type="button"
            aria-controls={descriptionId}
            aria-expanded={true}
            className="ml-moaft-gap-xs typo-ko-label-2-medium text-fg-neutral-caption"
            onClick={() => setExpanded(false)}
          >
            접기
          </button>
        )}
      </p>
      {hasOverflow && !expanded && (
        <button
          type="button"
          aria-controls={descriptionId}
          aria-expanded={false}
          className="absolute bottom-0 right-0 bg-surface-light pl-moaft-padding-xs typo-ko-label-2-medium text-fg-neutral-caption"
          onClick={() => setExpanded(true)}
        >
          … 더보기
        </button>
      )}
    </div>
  );
}
