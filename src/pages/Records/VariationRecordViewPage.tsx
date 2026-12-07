import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import RecordViewHeader from "../../components/record/RecordViewHeader";
import VariationRecordInfo from "../../components/record/VariationRecordInfo";
import VariationComparePanel from "../../components/record/VariationComparePanel";
import VariationCompareItem from "../../components/record/VariationCompareItem";
import { MOCK_VARIATION_RECORD } from "../../mocks/variationRecord";
import { ROUTES } from "../../routes";

import masterSymbol from "../../assets/icons/MasterSymbol.svg";

// [API 연결] 주소의 기록 ID로 생성 모음 기록을 불러오도록 교체합니다.
const RECORD = MOCK_VARIATION_RECORD;
const VARIATIONS = RECORD.variations;
// [API 연결] 로그인한 사용자가 작성자인지 서버 응답으로 판단합니다.
const IS_MY_RECORD = true;

// 저장된 생성 모음 기록 상세 화면 (REC-V-07)
export default function VariationRecordViewPage() {
  const { recordId = "" } = useParams();
  const navigate = useNavigate();

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(
    VARIATIONS[0]?.id ?? null,
  );
  const [selectedRightId, setSelectedRightId] = useState<string | null>(
    VARIATIONS[1]?.id ?? null,
  );
  const [toastMessage, setToastMessage] = useState("");

  const leftVariation = VARIATIONS.find((v) => v.id === selectedLeftId) ?? null;
  const rightVariation = VARIATIONS.find((v) => v.id === selectedRightId) ?? null;
  const tools = [...new Set(VARIATIONS.flatMap((v) => v.tools))];

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage(""), 2000);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/library");
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}${ROUTES.variation.share(recordId)}`,
      );
      showToast("공유 링크를 복사했어요.");
    } catch {
      showToast("링크를 복사하지 못했어요.");
    }
  };

  const handleDuplicate = () => {
    // [API 연결] 기록 복제 API
  };

  const handleDelete = () => {
    // [API 연결] 삭제 확인 모달을 띄운 뒤 기록 삭제 API 호출, 보관함으로 이동
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-surface-subtle">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <RecordViewHeader
          title={RECORD.title}
          isPrivate={!RECORD.isPublic}
          bookmarkCount={RECORD.bookmarkCount}
          isMine={IS_MY_RECORD}
          onBackClick={handleBack}
          onShareClick={handleCopyShareLink}
          onDuplicateClick={handleDuplicate}
          onEditClick={() => navigate(ROUTES.variation.recordEdit(recordId))}
          onDeleteClick={handleDelete}
        />

        <div className="flex min-h-0 flex-1">
          <aside
            className="flex w-[400px] shrink-0 flex-col gap-moaft-gap-xl overflow-y-auto overscroll-y-contain bg-surface-light px-moaft-padding-xl py-moaft-padding-xxl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <VariationRecordInfo
              title={RECORD.title}
              type={RECORD.type}
              hashtags={RECORD.hashtags}
              category={RECORD.category}
              tools={tools}
              authorId={RECORD.authorId}
              authorAvatar={masterSymbol}
              // [API 연결] 기록 작성일로 교체합니다.
              date={new Intl.DateTimeFormat("sv-SE")
                .format(new Date())
                .split("-")
                .join(".")}
            />

            <VariationComparePanel
              variations={VARIATIONS}
              leftId={selectedLeftId}
              rightId={selectedRightId}
              onLeftChange={setSelectedLeftId}
              onRightChange={setSelectedRightId}
            />
          </aside>

          <main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-moaft-padding-xxl py-[60px]">
            <div className="grid grid-cols-2 gap-moaft-gap-l">
              <VariationCompareItem
                variation={leftVariation}
                order={VARIATIONS.findIndex((v) => v.id === selectedLeftId) + 1}
                copyButton
              />
              <VariationCompareItem
                variation={rightVariation}
                order={VARIATIONS.findIndex((v) => v.id === selectedRightId) + 1}
                copyButton
              />
            </div>
          </main>
        </div>
      </div>

      {toastMessage && (
        <p
          role="status"
          className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-moaft-m bg-fill-tertiary-default px-moaft-padding-l py-moaft-padding-m typo-ko-label-2-medium text-fg-neutral-inverse"
        >
          {toastMessage}
        </p>
      )}
    </div>
  );
}
