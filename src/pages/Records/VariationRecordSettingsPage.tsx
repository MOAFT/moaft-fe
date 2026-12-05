import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import Badge from "../../components/ui/Badge";
import TagChip from "../../components/ui/TagChip";
import ActionButton from "../../components/ui/ActionButton";
import ToggleControl from "../../components/ui/ToggleControl";
import AutoSaveIndicator from "../../components/ui/AutoSaveIndicator";
import PromptHeader from "../../components/common/PromptHeader";
import TextBlock from "../../components/ui/TextBlock";
import ThumbnailCard from "../../components/common/ThumbnailCard";
import SumBox from "../../components/common/SumBox";

import masterSymbol from "../../assets/icons/MasterSymbol.svg";
import aiResultPlaceholder from "../../assets/records/ai-result-placeholder.png";

type Variation = {
  id: string;
  title: string;
  tools: string[];
  imageSrc: string;
  prompt: string;
};

// [API 연결] 이전 화면에서 전달받은 베리에이션 데이터로 교체합니다.
const MOCK_VARIATIONS: Variation[] = [
  {
    id: "v-1",
    title: "베리에이션 이름 01",
    tools: ["ChatGPT"],
    imageSrc: aiResultPlaceholder,
    prompt:
      "본 컴포넌트는 TextBox입니다. 인풋을 받는 용도가 아니며 장문의 텍스트를 묶기 위한 영역 용도로 사용됩니다. 너비는 width 100%(데스크탑) 접힌상태일때고, 펼치면 모든 프롬프트를 담아낼 수 있습니다.",
  },
  {
    id: "v-2",
    title: "베리에이션 이름 02",
    tools: ["Midjourney"],
    imageSrc: aiResultPlaceholder,
    prompt: "두 번째 베리에이션의 프롬프트 내용입니다.",
  },
  {
    id: "v-3",
    title: "베리에이션 이름 03",
    tools: ["DALL·E"],
    imageSrc: aiResultPlaceholder,
    prompt: "세 번째 베리에이션의 프롬프트 내용입니다.",
  },
];

// [API 연결] 이전 화면에서 전달받은 메타 데이터로 교체합니다.
const MOCK_TITLE = "작업 제목";
const MOCK_HASHTAGS = ["브랜드매거진", "브랜드", "브랜딩"];
const MOCK_CATEGORY = "일러스트";

export default function VariationRecordSettingsPage() {
  const navigate = useNavigate();

  const [selectedLeftId, setSelectedLeftId] = useState(MOCK_VARIATIONS[0].id);
  const [selectedRightId, setSelectedRightId] = useState(MOCK_VARIATIONS[1].id);
  const [isPublic, setIsPublic] = useState(true);
  const [allowCopy, setAllowCopy] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | null>(null);
  const [savedAtText, setSavedAtText] = useState("");

  const leftVariation =
    MOCK_VARIATIONS.find((v) => v.id === selectedLeftId) ?? MOCK_VARIATIONS[0];
  const rightVariation =
    MOCK_VARIATIONS.find((v) => v.id === selectedRightId) ?? MOCK_VARIATIONS[1];

  const handleSave = () => {
    setSaveStatus("saving");
    // [API 연결] 임시저장 API
    setTimeout(() => {
      setSaveStatus("saved");
      setSavedAtText("마지막 저장: 방금");
    }, 1000);
  };

  const handleUpload = () => {
    // [API 연결] 업로드 API
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-fill-tertiary-assistive">
      <Sidebar profileSrc={masterSymbol} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header
          type="record"
          title="생성 모음 기록하기"
          breadcrumbType="step3"
          onBackClick={() => navigate(-1)}
          onSaveClick={handleSave}
        />

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* 왼쪽 사이드 패널 */}
          <aside
            className="flex min-h-0 w-[400px] shrink-0 flex-col overflow-y-auto overscroll-y-contain bg-surface-light px-moaft-padding-xl pb-moaft-padding-l pt-moaft-padding-xxl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            onWheel={(e) => e.currentTarget.scrollBy({ top: e.deltaY })}
          >
            {/* 정보 섹션 */}
            <section className="flex flex-col gap-moaft-gap-s">
              <div className="flex gap-moaft-gap-xs">
                <Badge label="Variation" leadingIcon={false} type="solid" />
                <Badge label="이미지" leadingIcon={false} type="subtle" />
              </div>

              <h2 className="typo-ko-heading-1-semibold text-fg-neutral-title">
                {MOCK_TITLE}
              </h2>

              <div className="flex flex-wrap gap-moaft-gap-xs">
                {MOCK_HASHTAGS.map((tag) => (
                  <TagChip
                    key={tag}
                    label={tag}
                    style="neutral"
                    removeButton={false}
                  />
                ))}
              </div>

              <SumBox
                category={MOCK_CATEGORY}
                tools={[...new Set(MOCK_VARIATIONS.flatMap((v) => v.tools))]}
                authorId="유저 아이디"
                authorAvatar={masterSymbol}
                authorFallbackSrc={masterSymbol}
                date={new Intl.DateTimeFormat("sv-SE")
                  .format(new Date())
                  .split("-")
                  .join(".")}
              />
            </section>

            {/* 비교하기 섹션 */}
            <section className="mt-moaft-gap-xl flex flex-col gap-moaft-gap-m">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-moaft-gap-xs">
                  <h3 className="typo-ko-body-semibold text-fg-neutral-title">
                    비교하기
                  </h3>
                  <button
                    type="button"
                    aria-label="비교하기 안내"
                    className="flex size-8 items-center justify-center rounded-moaft-full text-fg-neutral-caption hover:bg-fill-state-hover"
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 20 20"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="10"
                        cy="10"
                        r="8.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M10 9v5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <circle cx="10" cy="6.5" r="0.75" fill="currentColor" />
                    </svg>
                  </button>
                </div>
                <span className="typo-ko-caption-regular text-fg-neutral-description">
                  결과물 {MOCK_VARIATIONS.length}개
                </span>
              </div>

              {/* 결과01 선택 */}
              <div className="flex flex-col gap-moaft-gap-s">
                <span className="typo-ko-label-2-medium text-fg-neutral-description">
                  결과01
                </span>
                <div
                  className="flex gap-moaft-gap-xs overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  onWheel={(e) => {
                    e.preventDefault();
                    e.currentTarget.scrollBy({ left: e.deltaY });
                  }}
                >
                  {MOCK_VARIATIONS.map((variation) => (
                    <ThumbnailCard
                      key={variation.id}
                      title={variation.title}
                      description={variation.tools[0] ?? ""}
                      thumbnailSrc={variation.imageSrc}
                      selected={selectedLeftId === variation.id}
                      onClick={() => setSelectedLeftId(variation.id)}
                    />
                  ))}
                </div>
              </div>

              {/* 결과02 선택 */}
              <div className="flex flex-col gap-moaft-gap-s">
                <span className="typo-ko-label-2-medium text-fg-neutral-description">
                  결과02
                </span>
                <div
                  className="flex gap-moaft-gap-xs overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  onWheel={(e) => {
                    e.preventDefault();
                    e.currentTarget.scrollBy({ left: e.deltaY });
                  }}
                >
                  {MOCK_VARIATIONS.map((variation) => (
                    <ThumbnailCard
                      key={variation.id}
                      title={variation.title}
                      description={variation.tools[0] ?? ""}
                      thumbnailSrc={variation.imageSrc}
                      selected={selectedRightId === variation.id}
                      onClick={() => setSelectedRightId(variation.id)}
                    />
                  ))}
                </div>
              </div>
            </section>
          </aside>

          {/* 오른쪽 콘텐츠 영역 */}
          <main
            className="min-h-0 min-w-0 flex-1 overflow-y-auto px-moaft-padding-xxl py-moaft-padding-xl"
            onWheel={(e) => e.currentTarget.scrollBy({ top: e.deltaY })}
          >
            {saveStatus && (
              <div className="mb-[24px]">
                <AutoSaveIndicator
                  status={saveStatus}
                  savedAtText={savedAtText}
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-moaft-gap-l">
              {/* 왼쪽 비교 항목 */}
              <div className="flex flex-col gap-moaft-gap-l">
                <PromptHeader
                  mode="view"
                  titleValue={leftVariation.title}
                  stepNumber={
                    MOCK_VARIATIONS.findIndex((v) => v.id === leftVariation.id) + 1
                  }
                  models={leftVariation.tools}
                />
                <div className="h-[465px] overflow-hidden rounded-moaft-m bg-fill-tertiary-assistive">
                  <img
                    src={leftVariation.imageSrc}
                    alt={`${leftVariation.title} 결과물`}
                    className="size-full object-cover"
                  />
                </div>
                <TextBlock
                  text={leftVariation.prompt}
                  expandButton
                  copyButton={false}
                />
              </div>

              {/* 오른쪽 비교 항목 */}
              <div className="flex flex-col gap-moaft-gap-l">
                <PromptHeader
                  mode="view"
                  titleValue={rightVariation.title}
                  stepNumber={
                    MOCK_VARIATIONS.findIndex((v) => v.id === rightVariation.id) + 1
                  }
                  models={rightVariation.tools}
                />
                <div className="h-[465px] overflow-hidden rounded-moaft-m bg-fill-tertiary-assistive">
                  <img
                    src={rightVariation.imageSrc}
                    alt={`${rightVariation.title} 결과물`}
                    className="size-full object-cover"
                  />
                </div>
                <TextBlock
                  text={rightVariation.prompt}
                  expandButton
                  copyButton={false}
                />
              </div>
            </div>
          </main>
        </div>

        {/* 하단 스낵바 */}
        <footer className="flex h-[100px] shrink-0 items-center justify-between border-t border-border-neutral-default bg-surface-light px-moaft-padding-xl">
          <div className="flex items-center gap-[60px]">
            <div className="flex items-center gap-moaft-gap-l">
              <div>
                <p className="typo-ko-body-medium text-fg-neutral-title">
                  기록 공개
                </p>
                <p className="typo-ko-label-2-regular text-fg-neutral-description">
                  기록을 게시할 때 적용할 공개 설정이에요
                </p>
              </div>
              <ToggleControl
                checked={isPublic}
                label={isPublic ? "공개" : "비공개"}
                onChange={setIsPublic}
              />
            </div>

            <div className="flex items-center gap-moaft-gap-l">
              <div>
                <p className="typo-ko-body-medium text-fg-neutral-title">
                  복제 허용
                </p>
                <p className="typo-ko-label-2-regular text-fg-neutral-description">
                  기록을 게시할 때 적용할 프롬프트 복제 설정이에요
                </p>
              </div>
              <ToggleControl
                checked={allowCopy}
                label={allowCopy ? "허용" : "비허용"}
                onChange={setAllowCopy}
              />
            </div>
          </div>

          <ActionButton label="업로드하기" size="L" onClick={handleUpload} />
        </footer>
      </div>
    </div>
  );
}
