import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import PromptHeader from "../../components/common/PromptHeader";
import StepListItem from "../../components/common/StepListItem";
import TextBlock from "../../components/ui/TextBlock";
import ActionButton from "../../components/ui/ActionButton";
import TextButton from "../../components/ui/TextButton";

import masterSymbol from "../../assets/icons/MasterSymbol.svg";
import aiResultPlaceholder from "../../assets/records/ai-result-placeholder.png";
import iconFlash from "../../assets/icons/IconFlash.svg";

type VariationStep = {
  id: string;
  title: string;
  tool: string;
  image: string;
  prompt: string;
};

// [API 연결] 실제 AI 분석 결과로 교체합니다.
const MOCK_STEPS: VariationStep[] = [
  {
    id: "v-1",
    title: "단계/변화 이름",
    tool: "사용 도구",
    image: aiResultPlaceholder,
    prompt:
      "본 컴포넌트는 TextBox입니다. 인풋을 받는 용도가 아니며 장문의 텍스트를 묶기 위한 영역 용도로 사용됩니다. 너비는 width 100%(데스크탑) 접힌상태일때고, 펼치면 모든 프롬프트를 담아낼 수 있습니다.",
  },
  {
    id: "v-2",
    title: "단계/변화 이름",
    tool: "사용 도구",
    image: aiResultPlaceholder,
    prompt: "AI 프롬프트 내용이 여기에 표시됩니다.",
  },
  {
    id: "v-3",
    title: "단계/변화 이름",
    tool: "사용 도구",
    image: aiResultPlaceholder,
    prompt: "세 번째 베리에이션의 프롬프트 내용입니다.",
  },
  {
    id: "v-4",
    title: "단계/변화 이름",
    tool: "사용 도구",
    image: aiResultPlaceholder,
    prompt: "네 번째 베리에이션의 프롬프트 내용입니다.",
  },
  {
    id: "v-5",
    title: "단계/변화 이름",
    tool: "사용 도구",
    image: aiResultPlaceholder,
    prompt: "다섯 번째 베리에이션의 프롬프트 내용입니다.",
  },
];

export default function VariationRecordAiReviewPage() {
  const navigate = useNavigate();

  const [steps, setSteps] = useState<VariationStep[]>(MOCK_STEPS);
  const [selectedStepId, setSelectedStepId] = useState(MOCK_STEPS[0].id);
  const [checkedStepIds, setCheckedStepIds] = useState<Set<string>>(
    new Set(MOCK_STEPS.map((s) => s.id)),
  );

  const selectedStep = steps.find((s) => s.id === selectedStepId) ?? steps[0];
  const checkedCount = checkedStepIds.size;

  const handleStepSelect = (id: string) => {
    setSelectedStepId(id);
  };

  const handleCheckedChange = (checked: boolean) => {
    setCheckedStepIds((current) => {
      const next = new Set(current);
      if (checked) {
        next.add(selectedStepId);
      } else {
        next.delete(selectedStepId);
      }
      return next;
    });
  };

  const handleReset = () => {
    setSteps(MOCK_STEPS);
    setSelectedStepId(MOCK_STEPS[0].id);
    setCheckedStepIds(new Set(MOCK_STEPS.map((s) => s.id)));
  };

  const handleNext = () => {
    navigate("/records/variation/new/edit");
  };

  const handleRetryAnalysis = () => {
    navigate(-1);
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-fill-tertiary-assistive">
      <Sidebar profileSrc={masterSymbol} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header
          type="record"
          title="생성 모음 기록하기"
          breadcrumbType="step1"
          onBackClick={() => navigate(-1)}
        />

        <div className="flex min-h-0 flex-1">
          {/* 왼쪽 사이드 패널 */}
          <aside className="flex w-[400px] shrink-0 flex-col bg-surface-light">
            <div className="flex min-h-0 flex-1 flex-col gap-moaft-gap-xl px-moaft-padding-xl pb-moaft-padding-xxl pt-moaft-padding-xxl">
              {/* 헤더 */}
              <div className="flex flex-col gap-moaft-gap-s">
                <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
                  AI 분석 결과
                </h2>
                <p className="typo-ko-body-regular text-fg-neutral-weak">
                  기록으로 보관할 결과물을 모두 선택해주세요
                  <br />
                  프롬프트는 다음 단계에서 수정할 수 있어요
                </p>
              </div>

              {/* 결과물 목록 */}
              <section className="flex min-h-0 flex-1 flex-col gap-moaft-gap-m">
                <div className="flex shrink-0 items-center justify-between py-moaft-padding-xs">
                  <span className="typo-ko-label-2-regular text-fg-neutral-description">
                    결과물 {steps.length}개
                  </span>
                  <span className="typo-ko-label-2-medium text-fg-accent-strong">
                    선택됨 {checkedCount}개
                  </span>
                </div>

                <div
                  className="flex min-h-0 flex-1 flex-col gap-moaft-gap-s overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  onWheel={(e) => e.currentTarget.scrollBy({ top: e.deltaY })}
                >
                  {steps.map((step) => (
                    <StepListItem
                      key={step.id}
                      title={step.title}
                      description={step.tool}
                      active={selectedStepId === step.id}
                      badge={false}
                      showNumber={false}
                      showCheckmark
                      checked={checkedStepIds.has(step.id)}
                      handle={false}
                      onClick={() => handleStepSelect(step.id)}
                    />
                  ))}
                </div>

                {/* 하단 캡션 */}
                <div className="flex shrink-0 items-center justify-between">
                  <span className="typo-ko-label-2-regular text-fg-neutral-description">
                    맞지 않는 부분이 많나요?
                  </span>
                  <button
                    type="button"
                    onClick={handleRetryAnalysis}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-0 border-0 bg-transparent p-0 typo-ko-label-2-medium text-fg-primary-strong"
                  >
                    <span>분석 재시도</span>
                    <span aria-hidden="true" className="ml-0.5 flex items-center">
                      <img src={iconFlash} alt="" className="size-5" />
                    </span>
                  </button>
                </div>
              </section>
            </div>

            {/* 하단 버튼 */}
            <div className="flex gap-moaft-gap-s bg-surface-light px-moaft-padding-xl pb-moaft-padding-xxl pt-moaft-padding-m">
              <ActionButton
                label="초기화"
                variant="tertiary"
                fullWidth
                onClick={handleReset}
              />
              <ActionButton
                label="다음"
                variant="primary"
                fullWidth
                onClick={handleNext}
              />
            </div>
          </aside>

          {/* 오른쪽 콘텐츠 영역 */}
          <main
            className="min-h-0 min-w-0 flex-1 overflow-y-auto px-moaft-padding-xxl py-moaft-padding-xl"
            onWheel={(e) => e.currentTarget.scrollBy({ top: e.deltaY })}
          >
            <div className="flex flex-col gap-moaft-gap-xl">
              <PromptHeader
                mode="edit"
                titleValue={selectedStep.title}
                models={["chatGpt", "Claude"]}
                badge={false}
                checked={checkedStepIds.has(selectedStepId)}
                checkboxLabel="이 베리에이션을 기록할게요"
                onCheckedChange={handleCheckedChange}
              />

              <div className="grid grid-cols-[minmax(0,1fr)_420px] items-start gap-moaft-gap-l">
                {/* 결과물 이미지 */}
                <section className="flex h-[576px] min-w-0 flex-col gap-moaft-gap-s">
                  <h3 className="typo-ko-label-2-medium text-fg-neutral-description">
                    결과물
                  </h3>
                  <div className="min-h-px flex-1 overflow-hidden rounded-moaft-m bg-fill-tertiary-assistive">
                    <img
                      src={selectedStep.image}
                      alt={`${selectedStep.title} 결과물`}
                      className="size-full object-cover"
                    />
                  </div>
                </section>

                {/* 프롬프트 */}
                <section className="flex w-[420px] flex-col gap-moaft-gap-s">
                  <h3 className="typo-ko-label-2-medium text-fg-neutral-description">
                    프롬프트
                  </h3>
                  <TextBlock
                    text={selectedStep.prompt}
                    expandButton
                    copyButton={false}
                  />
                </section>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
