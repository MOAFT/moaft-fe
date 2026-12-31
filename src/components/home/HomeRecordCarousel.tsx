import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
} from "react";

import { animate, useReducedMotion } from "framer-motion";

import IconButton from "../ui/IconButton";
import RecordCard from "../record/cards/RecordCard";

import iconBack from "../../assets/icons/IconBackSmall.svg";
import iconForward from "../../assets/icons/IconForward.svg";

import "./HomeRecordCarousel.css";

type HomeRecordCarouselProps = {
  children: ReactNode;
  label: string;
  loading?: boolean;
};

type Direction = "left" | "right";

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  startScrollLeft: number;
  moved: boolean;
};

const EDGE_WIDTH = 80;
const DRAG_THRESHOLD = 6;
const SCROLL_TOLERANCE = 1;
const SKELETON_COUNT = 4;

// 동기 Mock 데이터를 사용하는 동안 개발용 로딩 미리보기
const previewDelay = import.meta.env.DEV
  ? Number(import.meta.env.VITE_HOME_MOCK_DELAY_MS)
  : 0;

export default function HomeRecordCarousel({
  children,
  label,
  loading,
}: HomeRecordCarouselProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);

  const animationRef = useRef<{ stop: () => void } | null>(
    null,
  );

  const reduceMotion = useReducedMotion();

  const [edges, setEdges] = useState({
    left: false,
    right: false,
  });

  const [hoveredEdge, setHoveredEdge] =
    useState<Direction | null>(null);

  const [isDragging, setIsDragging] = useState(false);

  // 실제 로딩 상태가 전달된 경우 개발용 로딩 지연을 사용하지 않음
  const previewEnabled =
    loading === undefined &&
    Number.isFinite(previewDelay) &&
    previewDelay > 0;

  const [previewPending, setPreviewPending] =
    useState(previewEnabled);

  const isLoading = loading ?? previewPending;

  const interactive = !isLoading;

  const animateResults =
    loading !== undefined || previewEnabled;

  // 개발 환경에서만 Mock 로딩 모션을 미리 확인
  useEffect(() => {
    if (!previewEnabled || !previewPending) return;

    const timer = window.setTimeout(
      () => setPreviewPending(false),
      previewDelay,
    );

    return () => window.clearTimeout(timer);
  }, [previewEnabled, previewPending]);

  // 현재 스크롤 위치에 따른 좌우 이동 가능 여부
  const updateEdges = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const maxScroll =
      viewport.scrollWidth - viewport.clientWidth;

    const next = {
      left: viewport.scrollLeft > SCROLL_TOLERANCE,
      right:
        viewport.scrollLeft <
        maxScroll - SCROLL_TOLERANCE,
    };

    setEdges((prev) =>
      prev.left === next.left &&
      prev.right === next.right
        ? prev
        : next,
    );
  }, []);

  const stopAnimation = useCallback(() => {
    animationRef.current?.stop();
    animationRef.current = null;
  }, []);

  // 화면 크기 및 카드 목록 변경 감지
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;

    if (!viewport || !track) return;

    updateEdges();

    const observer = new ResizeObserver(updateEdges);

    observer.observe(viewport);
    observer.observe(track);

    return () => {
      observer.disconnect();
      stopAnimation();
    };
  }, [updateEdges, stopAnimation]);

  // Shift + 마우스 휠로 가로 이동
  useEffect(() => {
    const viewport = viewportRef.current;

    if (!viewport || !interactive) return;

    const handleWheel = (event: WheelEvent) => {
      if (event.deltaX !== 0 || event.shiftKey) {
        stopAnimation();
      }

      if (!event.shiftKey) return;

      const maxScroll =
        viewport.scrollWidth - viewport.clientWidth;

      if (maxScroll <= SCROLL_TOLERANCE) return;

      const delta = event.deltaX || event.deltaY;

      if (delta === 0) return;

      event.preventDefault();

      const multiplier =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? viewport.clientWidth
            : 1;

      viewport.scrollLeft += delta * multiplier;
    };

    viewport.addEventListener("wheel", handleWheel, {
      passive: false,
    });

    return () => {
      viewport.removeEventListener("wheel", handleWheel);
    };
  }, [interactive, stopAnimation]);

  // 화살표 버튼을 이용한 카드 이동
  const handleMove = (direction: Direction) => {
    const viewport = viewportRef.current;
    const track = trackRef.current;

    if (!viewport || !track) return;

    stopAnimation();
    setHoveredEdge(null);

    const firstCard = track.firstElementChild;

    if (!firstCard) return;

    const cardWidth = firstCard.getBoundingClientRect().width;

    const gap =
      parseFloat(getComputedStyle(track).columnGap) || 0;

    const distance = cardWidth + gap;
    const start = viewport.scrollLeft;

    const maxScroll =
      viewport.scrollWidth - viewport.clientWidth;

    const target = Math.max(
      0,
      Math.min(
        maxScroll,
        start + (direction === "right" ? distance : -distance),
      ),
    );

    if (Math.abs(target - start) <= SCROLL_TOLERANCE) {
      return;
    }

    if (reduceMotion) {
      viewport.scrollLeft = target;
      updateEdges();
      return;
    }

    // Figma: duration/normal, easing/standard
    animationRef.current = animate(start, target, {
      duration: 0.3,
      ease: [0.42, 0, 0.52, 0.96],

      onUpdate: (value) => {
        viewport.scrollLeft = value;
      },

      onComplete: () => {
        animationRef.current = null;
        updateEdges();
      },
    });
  };

  // 마우스 드래그 시작
  const handlePointerDown = (
    event: PointerEvent<HTMLDivElement>,
  ) => {
    suppressClickRef.current = false;

    if (
      !interactive ||
      event.pointerType !== "mouse" ||
      event.button !== 0
    ) {
      return;
    }

    const viewport = event.currentTarget;

    if (
      viewport.scrollWidth - viewport.clientWidth <=
      SCROLL_TOLERANCE
    ) {
      return;
    }

    stopAnimation();

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startScrollLeft: viewport.scrollLeft,
      moved: false,
    };
  };

  // 마우스 드래그 중 스크롤 이동
  const handlePointerMove = (
    event: PointerEvent<HTMLDivElement>,
  ) => {
    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;

    if (!drag.moved) {
      if (
        Math.abs(deltaX) < DRAG_THRESHOLD ||
        Math.abs(deltaX) < Math.abs(deltaY)
      ) {
        return;
      }

      drag.moved = true;

      event.currentTarget.setPointerCapture(event.pointerId);

      suppressClickRef.current = true;
      setIsDragging(true);
      setHoveredEdge(null);
    }

    event.preventDefault();

    event.currentTarget.scrollLeft =
      drag.startScrollLeft - deltaX;
  };

  const handleDragEnd = () => {
    dragRef.current = null;
    setIsDragging(false);
  };

  // 캐러셀 양 끝의 80px 영역 호버 감지
  const handleEdgeHover = (
    event: PointerEvent<HTMLDivElement>,
  ) => {
    if (
      !interactive ||
      event.pointerType !== "mouse" ||
      dragRef.current?.moved ||
      animationRef.current
    ) {
      setHoveredEdge(null);
      return;
    }

    const bounds =
      event.currentTarget.getBoundingClientRect();

    if (
      edges.left &&
      event.clientX - bounds.left <= EDGE_WIDTH
    ) {
      setHoveredEdge("left");
    } else if (
      edges.right &&
      bounds.right - event.clientX <= EDGE_WIDTH
    ) {
      setHoveredEdge("right");
    } else {
      setHoveredEdge(null);
    }
  };

  return (
    <div
      className="relative min-w-0 w-full"
      onPointerMove={handleEdgeHover}
      onPointerLeave={() => {
        setHoveredEdge(null);

        if (!dragRef.current?.moved) {
          dragRef.current = null;
        }
      }}
    >
      {isLoading && (
        <span className="sr-only" role="status">
          기록을 불러오는 중
        </span>
      )}

      {/* 가로 스크롤 영역 */}
      <div
        ref={viewportRef}
        role="region"
        aria-label={label}
        aria-busy={isLoading}
        tabIndex={interactive ? 0 : -1}
        data-lenis-prevent-wheel
        onScroll={updateEdges}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handleDragEnd}
        onPointerCancel={handleDragEnd}
        onLostPointerCapture={handleDragEnd}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          // 드래그 후 기록 카드가 클릭되는 현상 방지
          if (
            suppressClickRef.current &&
            event.detail !== 0
          ) {
            event.preventDefault();
            event.stopPropagation();
            suppressClickRef.current = false;
          }
        }}
        className={`
          w-full overflow-x-auto overflow-y-hidden
          overscroll-x-contain select-none
          [scrollbar-width:none]
          [&::-webkit-scrollbar]:hidden
          focus-visible:outline-2
          focus-visible:outline-border-primary-default
          ${isDragging ? "cursor-grabbing" : ""}
        `}
      >
        <div
          ref={trackRef}
          className="flex w-max min-w-full items-start gap-moaft-gap-s"
        >
          {isLoading
            ? Array.from(
                { length: SKELETON_COUNT },
                (_, index) => (
                  <div
                    key={`skeleton-${index}`}
                    className="home-skeleton w-[340px] shrink-0"
                  >
                    <RecordCard
                      type="loading"
                      className="min-w-0! max-w-none!"
                    />
                  </div>
                ),
              )
            : Children.map(children, (child, index) =>
                child == null ? null : (
                  <div
                    className={`w-[340px] shrink-0 ${
                      animateResults ? "home-card-enter" : ""
                    }`}
                    style={
                      animateResults
                        ? {
                            animationDelay: `${index * 60}ms`,
                          }
                        : undefined
                    }
                  >
                    {child}
                  </div>
                ),
              )}
        </div>
      </div>

      {/* 좌우 그라데이션 및 이동 버튼 */}
      {(["left", "right"] as const).map((direction) => {
        if (!edges[direction]) return null;

        const isLeft = direction === "left";

        const isVisible =
          interactive && hoveredEdge === direction;

        return (
          <div
            key={direction}
            className={`
              pointer-events-none absolute inset-y-0 z-30
              w-20
              ${
                isLeft
                  ? "left-0 bg-[linear-gradient(to_right,var(--color-surface-light)_20%,transparent)]"
                  : "right-0 bg-[linear-gradient(to_left,var(--color-surface-light)_20%,transparent)]"
              }
            `}
          >
            {interactive && (
              <div
                className={`
                  absolute top-1/2 -translate-y-1/2
                  transition-[opacity,translate]
                  duration-[var(--motion-duration-fast)]
                  motion-reduce:transition-none
                  has-[:focus-visible]:pointer-events-auto
                  has-[:focus-visible]:opacity-100
                  has-[:focus-visible]:translate-x-0
                  ${isLeft ? "left-0" : "right-0"}
                  ${
                    isVisible
                      ? "pointer-events-auto translate-x-0 opacity-100 ease-[var(--motion-easing-ease-out)]"
                      : `opacity-0 ease-[var(--motion-easing-standard)] ${
                          isLeft
                            ? "translate-x-2"
                            : "-translate-x-2"
                        }`
                  }
                `}
              >
                <IconButton
                  icon={
                    <img
                      src={isLeft ? iconBack : iconForward}
                      alt=""
                    />
                  }
                  variant="fill"
                  size="S"
                  ariaLabel={`${label} ${
                    isLeft ? "이전" : "다음"
                  } 기록 보기`}
                  onClick={() => handleMove(direction)}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}