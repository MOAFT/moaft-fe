import { useEffect, useId, useState } from "react";
import { useNavigate } from "react-router-dom";

import RecordCard from "../record/cards/RecordCard";
import ActionButton from "../ui/ActionButton";
import IconButton from "../ui/IconButton";
import Modal from "../ui/Modal";
import SheetHeader from "../ui/SheetHeader";
import Dialog from "../ui/Dialog";
import HomeRecordCarousel from "./HomeRecordCarousel";

import warningIcon from "../../assets/icons/IconWarning.svg";
import iconForward from "../../assets/icons/IconForward.svg";
import thumbnailPlaceholder from "../../assets/records/ai-result-placeholder.png";

import {
  listSavedRecordDrafts,
  deleteSavedRecordDrafts,
  type StoredDraft,
} from "../../utils/recordDraftDB";

import { formatRecordDate } from "../../utils/variationDraft";
import { ROUTES } from "../../routes";

type DraftSnapshot = {
  kind?: "variation";
  draftTitle?: string;
  title?: string;
  inputState?: {
    draftTitle?: string;
    resultFiles?: { file: File }[];
    files?: File[];
  };
  reviewState?: {
    draftTitle?: string;
  };
  editState?: {
    title?: string;
    representativeId?: string | null;
    variations?: {
      id: string;
      file?: File;
    }[];
  };
};

type HomeDraft = StoredDraft<DraftSnapshot>;

type DraftStatus = "loading" | "success" | "error";

type DraftSelection = {
  selected: boolean;
  onToggle: () => void;
};

const CARD_CLASS = "min-w-0! max-w-none!";

function getDraftTitle(data: DraftSnapshot) {
  return (
    data.draftTitle?.trim() ||
    data.reviewState?.draftTitle?.trim() ||
    data.inputState?.draftTitle?.trim() ||
    data.editState?.title?.trim() ||
    data.title?.trim() ||
    "무제"
  );
}

function getDraftThumbnailFile(data: DraftSnapshot) {
  if (data.kind === "variation") {
    const variations = data.editState?.variations ?? [];

    return (
      variations.find(
        (item) => item.id === data.editState?.representativeId,
      )?.file ??
      variations[0]?.file ??
      data.inputState?.files?.[0]
    );
  }

  return data.inputState?.resultFiles?.[0]?.file;
}

type DraftCardProps = {
  draft: HomeDraft;
  onClick?: () => void;
  selection?: DraftSelection;
};

function DraftCard({
  draft,
  onClick,
  selection,
}: DraftCardProps) {
  const file = getDraftThumbnailFile(draft.data);

  const [thumbnailSrc, setThumbnailSrc] = useState(
    thumbnailPlaceholder,
  );

  // 이미지 파일이 저장된 경우 기존 결과물을 썸네일로 표시
  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setThumbnailSrc(thumbnailPlaceholder);
      return;
    }

    const url = URL.createObjectURL(file);
    setThumbnailSrc(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <RecordCard
      type="personal"
      title={getDraftTitle(draft.data)}
      date={formatRecordDate(draft.updatedAt)}
      thumbnailSrc={thumbnailSrc}
      statusLabel={
        draft.data.kind === "variation" ? "Variation" : "Process"
      }
      categoryLabel=""
      onClick={onClick}
      selection={selection}
      state={selection?.selected ? "hover" : "default"}
      className={`${CARD_CLASS} ${
        selection?.selected
          ? "ring-2 ring-inset ring-border-primary-default"
          : ""
      }`}
    />
  );
}

type HomeDraftModalProps = {
  drafts: HomeDraft[];
  onClose: () => void;
  onDelete: (ids: string[]) => Promise<void>;
};

// 임시저장 기록 관리 모달
function HomeDraftModal({
  drafts,
  onClose,
  onDelete,
}: HomeDraftModalProps) {
  const titleId = useId();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pendingDeleteIds, setPendingDeleteIds] =
    useState<string[] | null>(null);

  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleToggle = (id: string) => {
    if (isDeleting) return;

    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id],
    );
  };

  const handleClose = () => {
    if (!isDeleting) onClose();
  };

  const handleCancelDelete = () => {
    if (!isDeleting) setPendingDeleteIds(null);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteIds?.length || isDeleting) return;

    setIsDeleting(true);
    setErrorMessage("");

    try {
      await onDelete(pendingDeleteIds);
      setSelectedIds([]);
      setPendingDeleteIds(null);
    } catch {
      setErrorMessage(
        "임시저장 기록을 삭제하지 못했어요. 다시 시도해 주세요.",
      );
      setPendingDeleteIds(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Modal
        labelledBy={titleId}
        onClose={handleClose}
        dialogClassName="
          !max-w-[720px]
          h-[736px] max-h-[calc(100dvh_-_2rem)]
          overflow-hidden
        "
        className="h-full min-h-0"
      >
        <SheetHeader
          title="임시 저장"
          titleId={titleId}
          showDescription={false}
          onClose={handleClose}
          className="shrink-0 max-w-none"
        />

        <div
          className="
            flex min-h-0 flex-1 flex-col
            gap-moaft-gap-m
          "
        >
          {/* 기록 개수 및 삭제 버튼 */}
          <div
            className="
              flex shrink-0 items-center justify-between
              gap-moaft-gap-s
            "
          >
            <p className="typo-ko-label-1-regular text-fg-neutral-title">
              총{" "}
              <span className="text-fg-primary-strong">
                {drafts.length}
              </span>
              개
            </p>

            <div className="flex items-center gap-moaft-gap-m">
              <ActionButton
                label="전체 삭제"
                variant="tertiary"
                size="S"
                disabled={isDeleting || drafts.length === 0}
                onClick={() =>
                  setPendingDeleteIds(
                    drafts.map((draft) => draft.id),
                  )
                }
              />

              <ActionButton
                label="선택 삭제"
                variant="tertiary"
                size="S"
                disabled={
                  isDeleting || selectedIds.length === 0
                }
                onClick={() =>
                  setPendingDeleteIds([...selectedIds])
                }
              />
            </div>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="typo-ko-label-2-regular text-fg-system-strong"
            >
              {errorMessage}
            </p>
          )}

          {/* 임시저장 기록 목록 */}
          <div
            data-lenis-prevent-wheel
            className="min-h-0 flex-1 overflow-y-auto"
          >
            <div
              className="
                grid grid-cols-2
                gap-x-moaft-gap-xs gap-y-moaft-gap-s
                max-[600px]:grid-cols-1
              "
            >
              {drafts.map((draft) => (
                <DraftCard
                  key={draft.id}
                  draft={draft}
                  selection={{
                    selected: selectedIds.includes(draft.id),
                    onToggle: () => handleToggle(draft.id),
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* 삭제 확인 */}
      {pendingDeleteIds && (
        <Dialog
          type="confirm"
          title="임시저장 기록을 삭제할까요?"
          description={`선택한 기록 ${pendingDeleteIds.length}개가 삭제되며, 삭제한 기록은 되돌릴 수 없어요.`}
          primaryLabel="삭제"
          secondaryLabel="취소"
          primaryDisabled={isDeleting}
          onPrimaryClick={() => void handleConfirmDelete()}
          onClose={handleCancelDelete}
        />
      )}
    </>
  );
}

export default function HomeDraftSection() {
  const navigate = useNavigate();

  const [drafts, setDrafts] = useState<HomeDraft[]>([]);
  const [status, setStatus] = useState<DraftStatus>("loading");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 기존 임시저장 목록 조회
  useEffect(() => {
    let cancelled = false;

    listSavedRecordDrafts<DraftSnapshot>()
      .then((records) => {
        if (cancelled) return;

        setDrafts(records);
        setStatus("success");
      })
      .catch(() => {
        if (cancelled) return;

        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  const handleRetry = () => {
    setStatus("loading");
    setLoadAttempt((prev) => prev + 1);
  };

  const handleDraftClick = (draft: HomeDraft) => {
    const path =
      draft.data.kind === "variation"
        ? ROUTES.variation.inputWithDraft(draft.id)
        : ROUTES.process.inputWithDraft(draft.id);

    navigate(path);
  };

  // 삭제 처리 후 임시저장 목록 다시 조회
  const handleDeleteDrafts = async (ids: string[]) => {
    await deleteSavedRecordDrafts(ids);

    try {
      const records =
        await listSavedRecordDrafts<DraftSnapshot>();

      setDrafts(records);

      if (records.length === 0) {
        setIsModalOpen(false);
      }
    } catch {
      setIsModalOpen(false);
      setStatus("error");
    }
  };

  // 임시저장된 기록이 없는 경우 영역 숨김
  if (status === "success" && drafts.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="이어서 작성하기"
      aria-busy={status === "loading"}
      className="flex min-w-0 w-full flex-col gap-moaft-gap-m"
    >
      <div
        className="
          flex items-center gap-moaft-gap-xs
          px-moaft-padding-xs
        "
      >
        <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">
          이어서 작성하기
        </h2>

        {status === "success" && (
          <IconButton
            icon={<img src={iconForward} alt="" />}
            ariaLabel="전체 임시저장 기록 보기"
            onClick={() => setIsModalOpen(true)}
          />
        )}
      </div>

      {status === "error" ? (
        <div
          className="
            flex min-h-[260px] flex-col
            items-center justify-center
            gap-moaft-gap-m text-center
          "
        >
          <div
            className="
              flex size-[42px] items-center justify-center
              rounded-moaft-full bg-surface-subtle
            "
          >
            <span
              aria-hidden="true"
              className="size-6 bg-fg-primary-strong"
              style={{
                mask: `url("${warningIcon}") center / contain no-repeat`,
              }}
            />
          </div>

          <p className="typo-ko-heading-2-semibold text-fg-neutral-title">
            임시저장된 기록을 불러오지 못했어요
          </p>

          <ActionButton
            label="다시 시도"
            variant="secondary"
            size="S"
            onClick={handleRetry}
          />
        </div>
      ) : (
        <HomeRecordCarousel
          label="이어서 작성하기"
          loading={status === "loading"}
        >
          {drafts.map((draft) => (
            <DraftCard
              key={draft.id}
              draft={draft}
              onClick={() => handleDraftClick(draft)}
            />
          ))}
        </HomeRecordCarousel>
      )}

      {isModalOpen && (
        <HomeDraftModal
          drafts={drafts}
          onClose={() => setIsModalOpen(false)}
          onDelete={handleDeleteDrafts}
        />
      )}
    </section>
  );
}