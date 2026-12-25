import { useId, useState } from "react";

import Modal from "../ui/Modal";
import SearchBar from "../ui/SearchBar";
import TagChip from "../ui/TagChip";
import ActionButton from "../ui/ActionButton";
import IconButton from "../ui/IconButton";
import closeIcon from "../../assets/icons/IconClose.svg";

const TAG_GROUPS = [
  {
    label: "이미지",
    tags: ["일러스트", "3D 이미지", "사진·실사", "그래픽·포스터", "캐릭터", "UI·디자인", "기타"],
  },
  {
    label: "영상",
    tags: ["숏폼·릴스", "애니메이션", "모션그래픽", "광고 영상", "튜토리얼 영상", "기타"],
  },
  {
    label: "텍스트",
    tags: ["글쓰기", "개발·코딩", "교육·학습", "기획·아이디어", "업무·문서", "리서치·분석", "마케팅·카피", "기타"],
  },
  {
    label: "결과물 링크",
    tags: ["웹사이트", "서비스", "문서", "기타"],
  },
  {
    label: "파일",
    tags: ["문서", "프레젠테이션", "스프레드시트", "디자인 원본", "압축 파일", "기타"],
  },
];

const MAX_TAGS = 10;

type TagInputModalProps = {
  initialSelected: string[];
  onConfirm: (selected: string[]) => void;
  onClose: () => void;
};

export default function TagInputModal({ initialSelected, onConfirm, onClose }: TagInputModalProps) {
  const titleId = useId();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>(initialSelected);

  const toggle = (tag: string) => {
    setSelected((prev) =>
      prev.includes(tag)
        ? prev.filter((t) => t !== tag)
        : prev.length < MAX_TAGS
          ? [...prev, tag]
          : prev,
    );
  };

  const visibleGroups = search
    ? TAG_GROUPS.map((g) => ({ ...g, tags: g.tags.filter((t) => t.includes(search)) })).filter(
        (g) => g.tags.length > 0,
      )
    : TAG_GROUPS;

  return (
    <Modal
      labelledBy={titleId}
      onClose={onClose}
      closeOnBackdrop
      dialogClassName="!max-w-[480px]"
      className="gap-moaft-gap-m"
    >
      {/* 헤더 */}
      <div className="flex shrink-0 items-center justify-between">
        <h2 id={titleId} className="typo-ko-heading-2-semibold text-fg-neutral-title">
          관심 분야 태그
        </h2>
        <IconButton
          icon={<img src={closeIcon} alt="" aria-hidden="true" />}
          ariaLabel="닫기"
          onClick={onClose}
        />
      </div>

      {/* 검색 */}
      <SearchBar
        value={search}
        placeholder="태그 검색"
        onChange={setSearch}
        className="w-full shrink-0"
      />

      {/* 태그 그룹 (스크롤) */}
      <div data-lenis-prevent-wheel className="flex h-75 shrink-0 flex-col gap-moaft-gap-l overflow-y-auto">
        {visibleGroups.map((group) => (
          <div key={group.label} className="flex shrink-0 flex-col gap-moaft-gap-s">
            <p className="typo-ko-label-2-medium px-moaft-padding-xs text-fg-neutral-caption">
              {group.label}
            </p>
            <div className="flex flex-wrap gap-x-moaft-gap-xs gap-y-moaft-gap-s">
              {group.tags.map((tag) => {
                const isSelected = selected.includes(tag);
                return (
                  <button
                    key={`${group.label}-${tag}`}
                    type="button"
                    onClick={() => toggle(tag)}
                    className={`inline-flex h-10 items-center justify-center whitespace-nowrap rounded-moaft-full border px-moaft-padding-m py-moaft-padding-s typo-ko-label-2-medium hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)] ${
                      isSelected
                        ? "border-border-primary-default bg-fill-primary-assistive text-fg-primary-default"
                        : "border-border-neutral-default bg-surface-light text-fg-neutral-title"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {visibleGroups.length === 0 && (
          <p className="typo-ko-body-regular text-fg-neutral-caption">검색 결과가 없어요</p>
        )}
      </div>

      {/* 하단: 선택된 태그 + 등록하기 */}
      <div className="flex shrink-0 flex-col gap-moaft-gap-m">
        <div className="flex flex-col gap-moaft-gap-s">
          <div className="flex items-center justify-between">
            <p className="typo-ko-label-2-medium text-fg-neutral-description">선택된 태그</p>
            <p className="typo-ko-caption-medium text-fg-neutral-caption">
              {selected.length}/{MAX_TAGS}
            </p>
          </div>
          <div className="flex flex-wrap gap-x-moaft-gap-xs gap-y-moaft-gap-s">
            {selected.map((tag) => (
              <TagChip key={tag} label={tag} removeButton onRemove={() => toggle(tag)} />
            ))}
          </div>
        </div>
        <div className="flex justify-end">
          <ActionButton label="등록하기" onClick={() => onConfirm(selected)} />
        </div>
      </div>
    </Modal>
  );
}
