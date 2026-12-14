import { useEffect, useState } from "react";

import SheetHeader from "../../ui/SheetHeader";
import TextField from "../../ui/TextField";
import TagChip from "../../ui/TagChip";
import ActionButton from "../../ui/ActionButton";


type HashtagModalProps = {
  open: boolean;
  confirmedHashtags: string[];
  suggestions: string[];
  onConfirm: (tags: string[]) => void;
  onClose: () => void;
};

export default function HashtagModal({
  open,
  confirmedHashtags,
  suggestions,
  onConfirm,
  onClose,
}: HashtagModalProps) {
  const [draftHashtags, setDraftHashtags] = useState<string[]>([]);
  const [searchInput, setSearchInput] = useState("");

  useEffect(() => {
    if (open) {
      setDraftHashtags(confirmedHashtags);
      setSearchInput("");
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;

  const normalizedSearch = searchInput.trim().replace(/^#/, "");

  // 검색어 없으면 선택된 태그만, 있으면 매칭 결과 (선택 상단)
  const displayList = normalizedSearch
    ? [
        // 직접 추가한 선택 태그 중 매칭
        ...draftHashtags.filter(
          (tag) => !suggestions.includes(tag) && tag.includes(normalizedSearch),
        ),
        // suggestions 중 선택된 것 매칭
        ...suggestions.filter(
          (tag) => draftHashtags.includes(tag) && tag.includes(normalizedSearch),
        ),
        // suggestions 중 미선택 매칭
        ...suggestions.filter(
          (tag) => !draftHashtags.includes(tag) && tag.includes(normalizedSearch),
        ),
      ]
    : draftHashtags;

  // 검색 결과가 없고, 이미 선택되지 않은 값이면 직접 등록 옵션 노출
  const showDirectAdd =
    normalizedSearch.length > 0 &&
    displayList.length === 0 &&
    !draftHashtags.includes(normalizedSearch);

  const handleToggle = (tag: string) => {
    setDraftHashtags((current) => {
      if (current.includes(tag)) return current.filter((t) => t !== tag);
      if (current.length >= 5) return current;
      return [...current, tag];
    });
  };

  const handleDirectAdd = () => {
    if (!normalizedSearch || draftHashtags.length >= 5) return;
    setDraftHashtags((prev) => [...prev, normalizedSearch]);
    setSearchInput("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="해시태그 등록하기"
        className="flex w-full max-w-[480px] flex-col gap-moaft-gap-m rounded-moaft-l bg-surface-light p-moaft-padding-xl"
      >
        <SheetHeader
          title="해시태그 등록하기"
          showDescription={false}
          onClose={onClose}
        />

        <TextField
          id="hashtag-search"
          value={searchInput}
          onChange={setSearchInput}
          placeholder="해시태그를 검색하세요"
          showLabel={false}
          showCaption={false}
        />

        <div className="h-[200px] overflow-y-auto">
          {displayList.map((tag) => {
            const isSelected = draftHashtags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleToggle(tag)}
                className={`flex w-full items-center justify-between rounded-moaft-s px-moaft-padding-m py-moaft-padding-s text-left typo-ko-body-regular ${
                  isSelected ? "text-fg-primary-default" : "text-fg-neutral-title"
                }`}
              >
                <span>#{tag}</span>
                {isSelected && (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                    className="size-5 shrink-0"
                  >
                    <path
                      d="M15.8335 5.83325L8.64935 14.0669C8.60193 14.1213 8.51879 14.1252 8.46644 14.0756L4.16683 9.99992"
                      stroke="currentColor"
                      strokeWidth="1.66667"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </button>
            );
          })}

          {showDirectAdd && (
            <button
              type="button"
              onClick={handleDirectAdd}
              disabled={draftHashtags.length >= 5}
              className="flex w-full items-center justify-between rounded-moaft-s px-moaft-padding-m py-moaft-padding-s text-left typo-ko-body-regular text-fg-neutral-title disabled:text-fg-neutral-weak"
            >
              <span>#{normalizedSearch}</span>
            </button>
          )}
        </div>

        <div className="flex flex-col gap-moaft-gap-s">
          <div className="flex items-center justify-between">
            <p className="typo-ko-label-2-medium text-fg-neutral-description">
              선택된 태그
            </p>
            <p className="typo-ko-caption-regular text-fg-neutral-caption">
              {draftHashtags.length}/5
            </p>
          </div>
          <div className="flex max-w-full gap-moaft-gap-xs overflow-x-auto">
            {draftHashtags.map((tag) => (
              <TagChip
                key={tag}
                label={`#${tag}`}
                style="neutral"
                removeButton
                onRemove={() => handleToggle(tag)}
                className="shrink-0"
              />
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <ActionButton label="등록하기" onClick={() => onConfirm(draftHashtags)} />
        </div>
      </section>
    </div>
  );
}
