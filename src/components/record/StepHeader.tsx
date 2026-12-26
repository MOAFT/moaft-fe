import { useState } from "react";
import Badge from "../ui/Badge";
import CheckBox from "../ui/CheckBox";
import TagChip from "../ui/TagChip";

type StepHeaderProps = {
  mode?: "select" | "view"; // 선택용 또는 읽기용 모드
  status?: "filled" | "empty"; // 이름 입력 상태
  badge?: boolean; // 확인 필요 Badge 표시 여부
  titleValue: string; // 단계·변화 이름
  placeholder?: string; // 이름이 비었을 때 안내 문구
  stepNumber?: number; // 읽기용 모드(mode="view")에서 표시할 단계 번호
  showNumber?: boolean; // 읽기용 모드에서 단계 번호를 표시할지. 표시하면 stepNumber를 전달해야 함
  models: string[]; // 사용한 모델 태그 목록
  wrapModels?: boolean;
  checked?: boolean; // 기록 체크박스 선택 상태
  checkboxLabel?: string;
  onCheckedChange?: (checked: boolean) => void; // 체크 상태 변경 시 호출
  className?: string; // 바깥 요소에 추가할 클래스
};

// 기록 화면에서 단계·변화 하나의 이름과 사용 모델을 보여주는 머리글
// - select: 기록할지 고르는 화면. 모델 태그, 이름, 확인 필요 배지, 체크박스
// - view: 읽기 화면. 단계 번호, 이름, 모델 태그
export default function StepHeader({
  mode = "select",
  status = "filled",
  badge = true,
  titleValue,
  placeholder = "이름을 추려내지 못했어요",
  checkboxLabel = "이 후보를 기록할게요",
  stepNumber,
  showNumber = true,
  models,
  wrapModels = false,
  checked,
  onCheckedChange,
  className = "",
}: StepHeaderProps) {
  const [internalChecked, setInternalChecked] = useState(false);
  const isEmpty = status === "empty";
  const isSelectMode = mode === "select";
  const currentChecked = checked ?? internalChecked;

  const handleCheckedChange = (nextChecked: boolean) => {
    if (checked === undefined) {
      setInternalChecked(nextChecked);
    }

    onCheckedChange?.(nextChecked);
  };

  return (
    <div
      className={`flex w-full items-center justify-between rounded-moaft-m bg-surface-light ${
        isSelectMode ? "px-moaft-padding-xl py-moaft-padding-l" : "p-moaft-padding-l"
      } ${className}`}
    >
      {isSelectMode ? (
        <>
          <div className="flex min-w-0 flex-1 flex-col items-start gap-moaft-gap-s">
            <div className="flex items-center gap-moaft-gap-xs">
              {models.map((model) => (
                <TagChip
                  key={model}
                  label={model}
                  style="neutral"
                  removeButton={false}
                  className="!h-7"
                />
              ))}
            </div>

            <p
              className={`typo-ko-heading-2-semibold ${
                isEmpty ? "text-fg-neutral-weak" : "text-fg-neutral-title"
              }`}
            >
              {isEmpty ? placeholder : titleValue}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-end justify-end gap-moaft-gap-m">
            {badge && isEmpty && (
              <Badge label="확인 필요" type="solid" size="S" />
            )}

            <div className="[&_label]:gap-moaft-gap-xs">
              <CheckBox
                checked={currentChecked}
                label={checkboxLabel}
                onChange={handleCheckedChange}
              />
            </div>
          </div>
        </>
      ) : (
        <div
          className={`flex min-w-0 flex-1 ${
            isEmpty
              ? "items-center justify-between gap-moaft-gap-m"
              : "flex-col gap-moaft-gap-s"
          }`}
        >
          <div
            className={`flex min-w-0 flex-1 items-center ${
              isEmpty ? "gap-moaft-gap-m" : "gap-moaft-gap-s"
            }`}
          >
            {showNumber && (
              <div className="flex size-6 shrink-0 items-center justify-center rounded-moaft-s bg-fill-primary-assistive">
                <span className="typo-ko-body-semibold text-fg-neutral-title">
                  {stepNumber}
                </span>
              </div>
            )}

            <p className="min-w-0 flex-1 whitespace-normal break-words typo-ko-heading-2-semibold text-fg-neutral-title">
              {titleValue}
            </p>
          </div>

          <div
            className={`flex items-center gap-moaft-gap-xs ${
              !isEmpty
                ? "flex-wrap empty:hidden"
                : wrapModels
                  ? "min-w-0 max-w-1/2 flex-wrap justify-end"
                  : "shrink-0"
            }`}
          >
            {models.map((model) => (
              <TagChip
                key={model}
                label={model}
                style="neutral"
                removeButton={false}
                className={wrapModels
                  ? "min-h-7 max-w-full !h-auto !whitespace-normal [overflow-wrap:anywhere]"
                  : "!h-7"}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
