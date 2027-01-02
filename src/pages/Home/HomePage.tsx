import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/layout/Sidebar";
import Badge from "../../components/ui/Badge";
import HomeDraftSection from "../../components/home/HomeDraftSection";
import HomeRecentBookmarks from "../../components/home/HomeRecentBookmarks";
import HomeRecentPopular from "../../components/home/HomeRecentPopular";

import defaultAvatar from "../../assets/icons/default_avatar.png";
import iconForward from "../../assets/icons/IconForwardStrong.svg";

import { ROUTES } from "../../routes";

type RecordStartButtonProps = {
  title: "Process" | "Variation";
  subtitle: string;
  badgeLabel: string;
  description: string;
  onClick: () => void;
};

function RecordStartButton({
  title,
  subtitle,
  badgeLabel,
  description,
  onClick,
}: RecordStartButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        group relative flex h-[280px] min-w-0 flex-1
        max-[800px]:flex-none
        flex-col items-start justify-center overflow-hidden
        rounded-moaft-l px-moaft-padding-xl py-moaft-padding-xxl
        text-left
        focus-visible:outline-2
        focus-visible:outline-border-primary-default
      "
      style={{
        background:
          "radial-gradient(ellipse, #FFFFFF 0%, #EAEAF4 100%)",
      }}
    >
      {/* 호버 배경 */}
      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          opacity-0 transition-opacity
          duration-[var(--motion-duration-normal)]
          ease-[var(--motion-easing-standard)]
          group-hover:opacity-100
          group-focus-visible:opacity-100
          motion-reduce:transition-none
        "
        style={{
          background:
            "radial-gradient(ellipse at 20% 32%, #7D68E7 0%, #9A8AEC 25%, #B7ABF1 50%, #F0EDFC 100%)",
        }}
      />

      {/* 기록하기 버튼 제목 */}
      <span
        className="
          absolute left-6 right-6 top-[98px]
          flex flex-col gap-moaft-gap-xs
          text-fg-neutral-description
          transition-[top,color]
          duration-[var(--motion-duration-normal)]
          ease-[var(--motion-easing-standard)]
          group-hover:top-8
          group-hover:text-fg-neutral-inverse
          group-focus-visible:top-8
          group-focus-visible:text-fg-neutral-inverse
          motion-reduce:transition-none
        "
      >
        <span className="flex items-center gap-moaft-gap-m">
          <span className="typo-eng-title-1-semibold">
            {title}
          </span>

          <span
            className="
              flex size-11 shrink-0 items-center
              justify-center rounded-moaft-full
              bg-surface-light
            "
          >
            <img
              src={iconForward}
              alt=""
              className="size-6"
            />
          </span>
        </span>

        <span className="typo-ko-heading-1-semibold">
          {subtitle}
        </span>
      </span>

      {/* 호버 시 표시되는 설명 */}
      <span
        className="
          pointer-events-none absolute bottom-8 left-6 right-6
          flex flex-col items-start gap-moaft-gap-xs
          opacity-0 transition-opacity
          duration-[var(--motion-duration-normal)]
          ease-[var(--motion-easing-standard)]
          group-hover:opacity-100
          group-focus-visible:opacity-100
          motion-reduce:transition-none
        "
      >
        <Badge
          label={badgeLabel}
          type="subtle"
          size="M"
          leadingIcon={false}
        />

        <span
          className={`
            px-moaft-gap-s text-fg-neutral-inverse
            ${
              title === "Process"
                ? "typo-ko-body-regular"
                : "typo-ko-body-medium"
            }
          `}
        >
          {description}
        </span>
      </span>
    </button>
  );
}

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="flex h-dvh overflow-hidden bg-surface-light">
      <Sidebar
        profileSrc={defaultAvatar}
        onBrandClick={() => navigate(ROUTES.home)}
        onItemNavigate={(href) => navigate(href)}
      />

      <main
        data-lenis-prevent-wheel
        className="
          min-h-0 min-w-0 flex-1 overflow-y-auto
          px-moaft-padding-xxl py-20
        "
      >
        <div
          className="
            mx-auto flex w-full max-w-[1440px]
            flex-col gap-moaft-gap-xxl
            px-moaft-padding-xxxl
            max-[900px]:px-0
          "
        >
          {/* 기록하기 시작 영역 */}
          <section className="flex flex-col gap-moaft-gap-m">
            <p className="typo-eng-title-1-semibold text-fg-neutral-caption">
              Share your Journey
            </p>

            <div className="flex flex-col gap-moaft-gap-l">
              <h1 className="typo-ko-title-2-semibold text-fg-neutral-description">
                어떻게 기록할까요?
              </h1>

              <div
                className="
                  flex gap-moaft-gap-s
                  max-[800px]:flex-col
                "
              >
                <RecordStartButton
                  title="Process"
                  subtitle="제작 과정"
                  badgeLabel="최종 결과물 1개"
                  description="하나의 결과물을 내기까지, 어떻게 AI를 활용했는지 기록하기에 적합해요."
                  onClick={() => navigate(ROUTES.process.input)}
                />

                <RecordStartButton
                  title="Variation"
                  subtitle="생성 모음"
                  badgeLabel="최종 결과물 최대 10개"
                  description="여러 결과물 시안과 그에 따른 프롬프트 비교에 적합해요."
                  onClick={() => navigate(ROUTES.variation.input)}
                />
              </div>
            </div>
          </section>

          {/* 이어서 작성하기 */}
          <HomeDraftSection />

          {/* 최근 북마크 */}
          <HomeRecentBookmarks />

          {/* 최근 인기 */}
          <HomeRecentPopular />
        </div>
      </main>
    </div>
  );
}