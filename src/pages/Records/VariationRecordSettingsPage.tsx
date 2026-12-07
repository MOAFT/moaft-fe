import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../../components/layout/Header";
import ActionButton from "../../components/ui/ActionButton";
import ToggleControl from "../../components/ui/ToggleControl";
import AutoSaveIndicator from "../../components/ui/AutoSaveIndicator";
import VariationRecordInfo from "../../components/record/VariationRecordInfo";
import VariationComparePanel from "../../components/record/VariationComparePanel";
import VariationCompareItem from "../../components/record/VariationCompareItem";
import { MOCK_VARIATION_RECORD } from "../../mocks/variationRecord";

import masterSymbol from "../../assets/icons/MasterSymbol.svg";

// [API 연결] 이전 화면에서 전달받은 기록 데이터로 교체합니다.
const RECORD = MOCK_VARIATION_RECORD;
const VARIATIONS = RECORD.variations;

export default function VariationRecordSettingsPage() {
  const navigate = useNavigate();

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(
    VARIATIONS[0]?.id ?? null,
  );
  const [selectedRightId, setSelectedRightId] = useState<string | null>(
    VARIATIONS[1]?.id ?? null,
  );
  const [isPublic, setIsPublic] = useState(true);
  const [allowCopy, setAllowCopy] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | null>(null);
  const [savedAtText, setSavedAtText] = useState("");

  const leftVariation = VARIATIONS.find((v) => v.id === selectedLeftId) ?? null;
  const rightVariation = VARIATIONS.find((v) => v.id === selectedRightId) ?? null;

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
            <VariationRecordInfo
              title={RECORD.title}
              type={RECORD.type}
              hashtags={RECORD.hashtags}
              category={RECORD.category}
              tools={[...new Set(VARIATIONS.flatMap((v) => v.tools))]}
              authorId={RECORD.authorId}
              authorAvatar={masterSymbol}
              date={new Intl.DateTimeFormat("sv-SE")
                .format(new Date())
                .split("-")
                .join(".")}
            />

            <VariationComparePanel
              className="mt-moaft-gap-xl"
              variations={VARIATIONS}
              leftId={selectedLeftId}
              rightId={selectedRightId}
              onLeftChange={setSelectedLeftId}
              onRightChange={setSelectedRightId}
            />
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
              <VariationCompareItem
                variation={leftVariation}
                order={VARIATIONS.findIndex((v) => v.id === selectedLeftId) + 1}
              />
              <VariationCompareItem
                variation={rightVariation}
                order={VARIATIONS.findIndex((v) => v.id === selectedRightId) + 1}
              />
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
