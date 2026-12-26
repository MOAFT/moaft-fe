import { Link } from "react-router-dom";

import Avatar from "../ui/Avatar";
import defaultAvatar from "../../assets/icons/default_avatar.png";

import type { PopularCreator } from "../../mocks/explore";

type PopularCreatorsProps = {
  creators: PopularCreator[];
  status: "success" | "loading" | "error";
};

export default function PopularCreators({
  creators,
  status,
}: PopularCreatorsProps) {
  return (
    <aside
      aria-labelledby="popular-creators-title"
      aria-busy={status === "loading"}
      className="
        flex w-[304px] shrink-0 flex-col
        gap-moaft-gap-m self-start
        rounded-moaft-l border border-border-neutral-weak
        bg-surface-light p-moaft-padding-xl
        max-[1000px]:w-full
      "
    >
      <h2
        id="popular-creators-title"
        className="typo-ko-headline-semibold text-fg-neutral-title"
      >
        인기 크리에이터
      </h2>

      {status === "loading" ? (
        <>
          <span className="sr-only" role="status">
            크리에이터를 불러오는 중
          </span>

          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="
                flex w-full items-center
                gap-moaft-gap-m p-moaft-padding-s
              "
            >
              <div className="size-8 shrink-0 rounded-moaft-full bg-surface-subtle" />

              <div className="flex min-w-0 flex-1 flex-col gap-moaft-gap-s">
                <div className="h-3 w-[80px] max-w-full rounded-moaft-m bg-surface-subtle" />
                <div className="h-3 w-[140px] max-w-full rounded-moaft-m bg-surface-subtle" />
              </div>
            </div>
          ))}
        </>
      ) : status === "error" ? (
        <div className="flex w-full flex-col items-center px-moaft-padding-s py-moaft-padding-xl">
          <p className="text-center typo-ko-label-2-regular text-fg-neutral-description">
            크리에이터를 불러오지 못했어요
          </p>
        </div>
      ) : (
        creators.map((creator) => (
          <Link
            key={creator.id}
            to={`/creators/${encodeURIComponent(creator.id)}`}
            className="
              flex w-full min-w-0 items-center gap-moaft-gap-m
              rounded-moaft-m p-moaft-padding-s
              hover:bg-fill-state-hover
              focus-visible:outline-2
              focus-visible:outline-border-primary-default
            "
          >
            <Avatar
              src={creator.avatarSrc}
              fallbackSrc={defaultAvatar}
              alt={`${creator.nickname} 프로필 이미지`}
              size="S"
              className="size-8!"
            />

            <div className="flex min-w-0 flex-col gap-moaft-gap-xs">
              <p className="truncate typo-ko-label-2-semibold text-fg-neutral-title">
                {creator.nickname}
              </p>

              <p className="truncate typo-ko-caption-regular text-fg-neutral-caption">
                @{creator.handle} · 저장{" "}
                {creator.bookmarkCount.toLocaleString("ko-KR")}
              </p>
            </div>
          </Link>
        ))
      )}
    </aside>
  );
}