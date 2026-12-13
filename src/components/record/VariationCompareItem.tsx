import ResultFilePreview from "./ResultFilePreview";
import StepHeader from "./StepHeader";
import TextBlock from "../ui/TextBlock";
import type { VariationItem } from "../../types/recordCreation";
import { getVariationResultType } from "../../utils/variationDraft";

type VariationCompareItemProps = {
  variation: VariationItem | null; // 보여줄 베리에이션. 고르지 않았으면 null
  order?: number; // 베리에이션 목록에서의 순서 (1부터). 생략하면 번호를 숨김
  coverImage?: boolean;
  copyButton?: boolean; // 프롬프트 복사 버튼 표시 여부
};

// 비교하기에서 고른 베리에이션 하나를 이름·결과물·프롬프트로 보여주는 영역
export default function VariationCompareItem({
  variation,
  order,
  coverImage = false,
  copyButton = false,
}: VariationCompareItemProps) {
  if (!variation) {
    return (
      <div className="flex min-h-[581px] items-center justify-center">
        <p className="typo-ko-label-1-regular text-fg-neutral-caption">
          비교할 결과물을 선택해주세요
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-moaft-gap-l">
      <StepHeader
        mode="view"
        titleValue={variation.title}
        stepNumber={order}
        showNumber={order !== undefined}
        models={variation.tools}
      />
      <div className="flex flex-col gap-moaft-gap-m">
        <div className="h-[465px] overflow-hidden rounded-moaft-m bg-surface-light">
          <ResultFilePreview
            className={coverImage ? "[&>img]:object-cover" : undefined}
            file={variation.file}
            src={variation.file ? undefined : variation.imageSrc}
            variationType={getVariationResultType(variation.file)}
            alt={`${variation.title || "베리에이션"} 결과물`}
          />
        </div>
        <TextBlock text={variation.prompt} expandButton copyButton={copyButton} />
      </div>
    </div>
  );
}
