import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import RecordViewHeader from "../../components/record/RecordViewHeader";
import Sidebar from "../../components/layout/Sidebar";
import VariationRecordInfo from "../../components/record/VariationRecordInfo";
import VariationComparePanel from "../../components/record/VariationComparePanel";
import VariationCompareItem from "../../components/record/VariationCompareItem";
import TextButton from "../../components/ui/TextButton";
import Toast from "../../components/ui/Toast";
import { ROUTES } from "../../routes";
import { MOCK_BOOKMARK_COUNT, MOCK_CURRENT_USER_ID } from "../../mocks/common";
import { MOCK_VARIATION_RECORD } from "../../mocks/variationRecord";
import {
  loadVariationRecordView,
  type VariationRecordView,
} from "../../utils/variationDraft";

import masterSymbol from "../../assets/icons/MasterSymbol.svg";

// [API 연결] 로그인한 사용자가 작성자인지 서버 응답으로 판단합니다.
const IS_MY_RECORD = true;

// 저장된 생성 모음 기록 상세 화면 (REC-V-07)
export default function VariationRecordViewPage() {
  const { recordId = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const cameFromCreation =
    (location.state as { from?: string } | null)?.from === "creation";

  const [record, setRecord] = useState<VariationRecordView | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "empty">(
    "loading",
  );
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState("");

  // 기록 불러오기: 지금은 브라우저 저장소에서 읽음
  // [API 연결] 주소의 기록 ID로 서버에서 기록을 불러오도록 교체합니다.
  // 개발 모드에서 저장된 기록이 없으면 예시 데이터를 보여줌
  useEffect(() => {
    let cancelled = false;
    loadVariationRecordView(recordId)
      .then((saved) => {
        if (cancelled) return;
        const next = saved ?? (import.meta.env.DEV ? MOCK_VARIATION_RECORD : null);
        if (!next) {
          setLoadState("empty");
          return;
        }
        setRecord(next);
        setSelectedLeftId(next.variations[0]?.id ?? null);
        setSelectedRightId(next.variations[1]?.id ?? null);
        setLoadState("ready");
      })
      .catch((error) => {
        console.error("기록 정보를 불러오지 못했어요.", error);
        if (!cancelled) setLoadState("empty");
      });
    return () => {
      cancelled = true;
    };
  }, [recordId]);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage(""), 2000);
  };

  // 기록하기를 마치고 들어왔으면 보관함으로, 아니면 이전 화면으로 이동
  const handleBack = () => {
    if (!cameFromCreation && window.history.length > 1) {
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

  const handleShare = async () => {
    if (!record?.isPublic) return;

    if (!navigator.share) {
      await handleCopyShareLink();
      return;
    }

    try {
      await navigator.share({
        title: record.title || "생성 모음 기록",
        url: `${window.location.origin}${ROUTES.variation.share(recordId)}`,
      });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;

      showToast("공유 창을 열지 못했어요.");
    }
  };

  const handleDuplicate = () => {
    // [API 연결] 기록 복제 API
  };

  const handleDelete = () => {
    // [API 연결] 삭제 확인 모달을 띄운 뒤 기록 삭제 API 호출, 보관함으로 이동
  };

  if (loadState !== "ready" || !record) {
    return (
      <main className="flex min-h-dvh flex-col items-start gap-moaft-gap-s bg-surface-subtle p-moaft-padding-xl">
        <p className="typo-ko-body-regular text-fg-neutral-description">
          {loadState === "loading"
            ? "기록을 불러오는 중이에요."
            : "기록 정보를 불러오지 못했어요."}
        </p>
        {loadState === "empty" && (
          <TextButton
            label="보관함으로 돌아가기"
            onClick={() => navigate("/library")}
          />
        )}
      </main>
    );
  }

  const VARIATIONS = record.variations;
  const leftVariation = VARIATIONS.find((v) => v.id === selectedLeftId) ?? null;
  const rightVariation = VARIATIONS.find((v) => v.id === selectedRightId) ?? null;
  const tools = [...new Set(VARIATIONS.flatMap((v) => v.tools))];

  return (
    <div className="flex h-dvh overflow-hidden bg-surface-subtle">
      <Sidebar
        profileSrc={masterSymbol}
        onBrandClick={() => navigate(ROUTES.home)}
        onProfileClick={() => navigate("/mypage")}
      />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <RecordViewHeader
          title={record.title}
          isPrivate={!record.isPublic}
          bookmarkCount={MOCK_BOOKMARK_COUNT}
          isMine={IS_MY_RECORD}
          onBackClick={handleBack}
          onShareClick={handleShare}
          onDuplicateClick={handleDuplicate}
          onEditClick={() => navigate(ROUTES.variation.recordEdit(recordId))}
          onDeleteClick={handleDelete}
        />

        <div className="flex min-h-0 flex-1">
          <aside
            data-lenis-prevent-wheel
            className="flex w-[400px] shrink-0 flex-col gap-moaft-gap-xl overflow-y-auto overscroll-y-contain bg-surface-light px-moaft-padding-xl py-moaft-padding-xxl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <VariationRecordInfo
              title={record.title}
              type={record.type}
              hashtags={record.hashtags}
              category={record.category}
              tools={tools}
              authorId={MOCK_CURRENT_USER_ID}
              authorAvatar={masterSymbol}
              date={record.date}
              showAuthorDivider
            />

            <VariationComparePanel
              variations={VARIATIONS}
              leftId={selectedLeftId}
              rightId={selectedRightId}
              onLeftChange={setSelectedLeftId}
              onRightChange={setSelectedRightId}
            />
          </aside>

          <main data-lenis-prevent-wheel className="min-h-0 min-w-0 flex-1 overflow-y-auto px-moaft-padding-xxl py-moaft-padding-xxl">
            <div className="grid grid-cols-2 gap-moaft-gap-l">
              <VariationCompareItem
                variation={leftVariation}
                copyButton={record.allowCopy}
              />
              <VariationCompareItem
                variation={rightVariation}
                copyButton={record.allowCopy}
              />
            </div>
          </main>
        </div>
      </div>

      {toastMessage && (
        <Toast
          message={toastMessage}
          className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2"
        />
      )}
    </div>
  );
}
