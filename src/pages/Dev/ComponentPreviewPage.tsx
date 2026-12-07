import { useState } from "react";
import type { ReactNode } from "react";

import PageNavigation from "../../components/ui/PageNavigation";
import PageNavigationItem from "../../components/ui/PageNavigationItem";
import SnackBar from "../../components/ui/SnackBar";
import Toast from "../../components/ui/Toast";
import Tooltip from "../../components/ui/Tooltip";
import Dialog from "../../components/ui/Dialog";
import ActionButton from "../../components/ui/ActionButton";
import IconButton from "../../components/ui/IconButton";
import iconShare from "../../assets/icons/IconShare.svg";
import iconCopy from "../../assets/icons/IconCopy.svg";

// 개발용 컴포넌트 미리보기 화면 (/dev/components, 개발 모드에서만 열림)
// 1205 수정사항의 신규 컴포넌트를 한 화면에서 확인

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-moaft-gap-m rounded-moaft-l bg-surface-light p-moaft-padding-xl">
      <h2 className="typo-ko-heading-2-semibold text-fg-neutral-title">{title}</h2>
      {children}
    </section>
  );
}

function Caption({ children }: { children: ReactNode }) {
  return (
    <p className="typo-ko-label-2-regular text-fg-neutral-caption">{children}</p>
  );
}

export default function ComponentPreviewPage() {
  const [page, setPage] = useState(1);
  const [manyPage, setManyPage] = useState(10);
  const [showSnackBar, setShowSnackBar] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [dialogType, setDialogType] = useState<
    "alert" | "confirm" | "options" | null
  >(null);

  const openToast = () => {
    setShowToast(true);
    window.setTimeout(() => setShowToast(false), 2000);
  };

  return (
    <div className="min-h-screen bg-surface-subtle px-moaft-padding-xl py-moaft-padding-xxl">
      <div className="mx-auto flex max-w-[960px] flex-col gap-moaft-gap-l">
        <h1 className="typo-ko-title-2-semibold text-fg-neutral-title">
          컴포넌트 미리보기
        </h1>

        <Section title="PageNavigation">
          <Caption>전체 9페이지. 첫 페이지에서 이전 버튼, 마지막 페이지에서 다음 버튼 비활성화</Caption>
          <PageNavigation currentPage={page} totalPages={9} onPageChange={setPage} />
          <Caption>전체 30페이지. 현재 페이지가 가운데쯤 오도록 번호 9개만 노출</Caption>
          <PageNavigation
            currentPage={manyPage}
            totalPages={30}
            onPageChange={setManyPage}
          />
        </Section>

        <Section title="PageNavigation/Item">
          <Caption>default · hover(마우스를 올려 확인) · selected</Caption>
          <div className="flex items-center gap-moaft-gap-l">
            <PageNavigationItem pageNum={2} />
            <PageNavigationItem pageNum={2} selected />
          </div>
        </Section>

        <Section title="SnackBar">
          <Caption>기본 (아이콘 + 문구 + 버튼 + 닫기)</Caption>
          <SnackBar
            message="성공적으로 수행됐어요"
            actionLabel="라벨"
            onClose={() => {}}
          />
          <Caption>버튼·닫기 없이</Caption>
          <SnackBar message="성공적으로 수행됐어요" />
          <Caption>화면 하단에 띄우기</Caption>
          <ActionButton
            label="SnackBar 띄우기"
            variant="secondary"
            size="S"
            onClick={() => setShowSnackBar(true)}
          />
        </Section>

        <Section title="Toast">
          <Toast message="복사 완료" />
          <Caption>화면 하단에 2초간 띄우기</Caption>
          <ActionButton
            label="Toast 띄우기"
            variant="secondary"
            size="S"
            onClick={openToast}
          />
        </Section>

        <Section title="Tooltip">
          <Caption>아이콘에 마우스를 올리거나 Tab 키로 포커스</Caption>
          <div className="flex items-center gap-moaft-gap-xl py-moaft-padding-xl">
            <Tooltip label="공유하기">
              <IconButton
                icon={<img src={iconShare} alt="" />}
                ariaLabel="공유하기"
              />
            </Tooltip>
            <Tooltip label="복사하기" placement="bottom">
              <IconButton
                icon={<img src={iconCopy} alt="" />}
                ariaLabel="복사하기"
              />
            </Tooltip>
          </div>
        </Section>

        <Section title="Dialog">
          <div className="flex gap-moaft-gap-s">
            <ActionButton label="alert" variant="secondary" size="S" onClick={() => setDialogType("alert")} />
            <ActionButton label="confirm" variant="secondary" size="S" onClick={() => setDialogType("confirm")} />
            <ActionButton label="options" variant="secondary" size="S" onClick={() => setDialogType("options")} />
          </div>
        </Section>
      </div>

      {showSnackBar && (
        <SnackBar
          message="성공적으로 수행됐어요"
          actionLabel="되돌리기"
          onAction={() => setShowSnackBar(false)}
          onClose={() => setShowSnackBar(false)}
          className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2"
        />
      )}

      {showToast && (
        <Toast
          message="복사 완료"
          className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2"
        />
      )}

      {dialogType && (
        <Dialog
          type={dialogType}
          title={"헤더\n두줄까지 노출"}
          description={
            dialogType === "options"
              ? "저장하지 않고 나가면 작성 중인 내용이 사라져요."
              : "AI 분석 결과를 다시 확인할 수 있지만, 현재 내용 편집 단계에서의 수정사항은 반영되지 않아요."
          }
          primaryLabel={
            dialogType === "alert"
              ? "확인"
              : dialogType === "confirm"
                ? "실행하기"
                : "임시저장하고 나가기"
          }
          secondaryLabel={dialogType === "options" ? "저장하지 않고 나가기" : undefined}
          onPrimaryClick={() => setDialogType(null)}
          onClose={() => setDialogType(null)}
        />
      )}
    </div>
  );
}
