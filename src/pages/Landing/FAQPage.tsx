
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import LandingHeader from "./LandingHeader";
import LoginModal from "../../components/auth/LoginModal";

import chevronDown from "../../assets/landing/faq-chevron-down.svg";

type FaqItem = {
  number: string;
  question: string;
  answer: string;
};

const FAQ_ITEMS: FaqItem[] = [
  {
    number: "01",
    question: "MOAFT는 어떤 서비스인가요?",
    answer:
      "MOAFT는 AI를 활용해 만든 결과물과 그 제작 과정을 기록하고 공유하는 서비스입니다.\n\nAI 대화 공유 링크, 캡처 이미지, 직접 입력한 내용을 바탕으로 프롬프트와 작업 단계를 정리해 한곳에 보관할 수 있어요.\n저장한 기록은 다시 사용하거나 링크로 공유하고, 다른 사람의 공개 기록도 둘러볼 수 있습니다.",
  },
  {
    number: "02",
    question: "기존 프롬프트 저장 서비스와 무엇이 다른가요?",
    answer:
      "MOAFT는 최종 프롬프트만 저장하는 것이 아니라 결과물이 만들어지고 변화한 과정까지 함께 기록합니다.\n\n사용한 AI 도구, 입력 자료, 단계별 프롬프트와 결과물을 하나의 흐름으로 연결해 남길 수 있어요.\n기록을 공유하면 받은 사람도 전체 제작 과정을 확인하고 필요한 기록을 자신의 보관함에 저장할 수 있습니다.",
  },
  {
    number: "03",
    question: "변화 과정 기록과 제작 과정 기록은 어떻게 다른가요?",
    answer:
      "변화 과정 기록은 프롬프트를 수정할 때마다 하나의 결과물이 어떻게 달라졌는지 기록하는 방식입니다.\n수정 전후의 프롬프트와 결과물을 연결해 최종 결과가 만들어진 흐름을 확인할 수 있어요.\n\n제작 과정 기록은 여러 AI 도구와 입력 자료, 프롬프트, 결과물을 작업 순서대로 기록하는 방식입니다.\n기획부터 이미지 생성, 영상 제작, 최종 편집처럼 여러 단계가 연결된 작업에 적합합니다.",
  },
  {
    number: "04",
    question: "여러 프롬프트와 결과물을 하나의 기록에 담을 수 있나요?",
    answer:
      "네. 하나의 기록 안에 여러 프롬프트와 결과물을 단계별로 추가할 수 있습니다.\n\n프롬프트를 수정하며 결과가 달라진 과정은 변화 과정 기록으로,\n여러 도구와 작업 단계가 연결된 과정은 제작 과정 기록으로 정리할 수 있어요.",
  },
];

type FaqAccordionItemProps = {
  item: FaqItem;
  isOpen: boolean;
  reducedMotion: boolean;
  onToggle: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
};

function FaqAccordionItem({
  item,
  isOpen,
  reducedMotion,
  onToggle,
  onHoverStart,
  onHoverEnd,
}: FaqAccordionItemProps) {
  const answerId = `faq-answer-${item.number}`;

  return (
    <div
      className="group border-b border-border-neutral-default pb-8"
      onPointerEnter={(event) => {
        if (
          event.pointerType === "mouse" &&
          window.matchMedia("(hover: hover)").matches
        ) {
          onHoverStart();
        }
      }}
      onPointerLeave={onHoverEnd}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={answerId}
        onClick={onToggle}
        className="
          flex w-full items-start gap-4
          border-0 bg-transparent pt-8
          text-left cursor-pointer
          focus-visible:outline-2
          focus-visible:outline-border-primary-default
        "
      >
        <span
          className="
            shrink-0 typo-eng-heading-1-bold
            text-fg-neutral-title
            group-hover:text-fg-primary-default
          "
        >
          {item.number}
        </span>

        <span className="min-w-0 flex-1 typo-ko-heading-1-bold text-fg-neutral-title">
          {item.question}
        </span>

        <span className="flex size-8 shrink-0 items-center justify-center">
          <motion.img
            src={chevronDown}
            alt=""
            width={24}
            height={24}
            initial={false}
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.2,
              ease: "easeOut",
            }}
            className="
              block size-6
              group-hover:[filter:brightness(0)_saturate(100%)_invert(29%)_sepia(89%)_saturate(2300%)_hue-rotate(242deg)]
            "
          />
        </span>
      </button>

      <motion.div
        id={answerId}
        aria-hidden={!isOpen}
        initial={false}
        animate={{ height: isOpen ? "auto" : 0 }}
        transition={{
          duration: reducedMotion ? 0 : 0.3,
          ease: "easeOut",
        }}
        className="overflow-hidden"
      >
        <div className="flex gap-4 pt-4">
          <span
            aria-hidden="true"
            className="invisible shrink-0 typo-eng-heading-1-bold"
          >
            {item.number}
          </span>

          <motion.p
            initial={false}
            animate={{ opacity: isOpen ? 1 : 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.2,
              delay: reducedMotion || !isOpen ? 0 : 0.1,
            }}
            className="
              min-w-0 flex-1
              whitespace-pre-line
              typo-ko-body-regular
              text-fg-neutral-description
            "
          >
            {item.answer}
          </motion.p>

          <span aria-hidden="true" className="size-8 shrink-0" />
        </div>
      </motion.div>
    </div>
  );
}

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [showLogin, setShowLogin] = useState(false);

  const reducedMotion = Boolean(useReducedMotion());

  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverLockedUntil = useRef(0);

  const clearHoverTimer = () => {
    if (hoverTimer.current !== null) {
      clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  };

  const lockHover = () => {
    hoverLockedUntil.current =
      Date.now() + (reducedMotion ? 0 : 300);
  };

  const handleHoverStart = (index: number) => {
    clearHoverTimer();

    if (
      openIndex === index ||
      Date.now() < hoverLockedUntil.current
    ) {
      return;
    }

    hoverTimer.current = setTimeout(() => {
      hoverTimer.current = null;

      if (Date.now() < hoverLockedUntil.current) return;

      setOpenIndex(index);
      lockHover();
    }, 150);
  };

  const handleToggle = (index: number) => {
    clearHoverTimer();
    lockHover();

    setOpenIndex((current) =>
      current === index ? null : index
    );
  };

  useEffect(() => {
    return () => {
      if (hoverTimer.current !== null) {
        clearTimeout(hoverTimer.current);
      }
    };
  }, []);

  return (
    <div className="flex min-h-screen w-full flex-col bg-surface-light">
      <LandingHeader
        activeTab="faq"
        onOpenLogin={() => setShowLogin(true)}
      />

      <main className="w-full pt-24.25">
        <div className="mx-auto w-full max-w-[1144px] px-5 xl:px-0">
          <div className="flex flex-col gap-5 pt-15 pb-15">
            <h1 className="typo-ko-display-2-bold text-fg-neutral-title">
              자주 묻는 질문
            </h1>

            <p className="font-ko-brand font-moaft-regular text-moaft-20 leading-moaft-28 tracking-moaft-normal text-fg-neutral-description">
              시작하기 전에 궁금한 점을 확인하세요
            </p>
          </div>

          <div
            className="
              w-full max-w-[871px]
              border-t border-border-neutral-default pb-30
            "
          >
            {FAQ_ITEMS.map((item, index) => (
              <FaqAccordionItem
                key={item.number}
                item={item}
                isOpen={openIndex === index}
                reducedMotion={reducedMotion}
                onToggle={() => handleToggle(index)}
                onHoverStart={() => handleHoverStart(index)}
                onHoverEnd={clearHoverTimer}
              />
            ))}
          </div>
        </div>
      </main>

      <LoginModal
        isOpen={showLogin}
        onClose={() => setShowLogin(false)}
      />
    </div>
  );
}
