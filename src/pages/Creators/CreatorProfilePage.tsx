import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/layout/Sidebar";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import TagChip from "../../components/ui/TagChip";
import RecordCard from "../../components/record/cards/RecordCard";
import PageNavigation from "../../components/ui/PageNavigation";
import ProfileLinkItem from "../../components/mypage/ProfileLinkItem";
import IconButton from "../../components/ui/IconButton";

import defaultAvatar from "../../assets/icons/default_avatar.png";
import iconBack from "../../assets/icons/IconBack.svg";
import iconLock from "../../assets/icons/IconLock.svg";
import iconViewOff from "../../assets/icons/IconView-off.svg";
import iconWarning from "../../assets/icons/IconWarning.svg";
import { MOCK_CREATOR_PROFILE, MOCK_CREATOR_RECORDS } from "../../mocks/creators";

export default function CreatorProfilePage() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);

  // [API 연결] useParams로 creatorId를 받아 프로필 조회
  const profile = MOCK_CREATOR_PROFILE;
  const records = MOCK_CREATOR_RECORDS;
  const isPrivate = !profile.isPublic;

  // [API 연결] 에러 상태 관리
  const [hasError] = useState(false);

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar profileSrc={defaultAvatar} onBrandClick={() => navigate("/home")} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* 헤더 */}
        <header className="flex h-[84px] w-full shrink-0 items-center border-b border-border-neutral-weak bg-surface-light px-moaft-padding-xl py-moaft-padding-l">
          <div className="flex items-center gap-moaft-gap-s">
            <IconButton
              icon={<img src={iconBack} alt="" aria-hidden="true" />}
              size="L"
              variant="default"
              ariaLabel="뒤로가기"
              onClick={() => navigate(-1)}
            />
            <div className="flex items-center gap-moaft-gap-xs">
              <h1 className="typo-ko-heading-2-bold text-fg-neutral-title">
                {profile.nickname}님의 프로필
              </h1>
              {isPrivate && (
                <img
                  src={iconLock}
                  alt="비공개"
                  aria-label="비공개 프로필"
                  className="size-6"
                />
              )}
            </div>
          </div>
        </header>

        {/* 콘텐츠 영역 */}
        <div
          className="relative flex min-h-0 flex-1 flex-col overflow-hidden px-moaft-padding-xxl py-moaft-gap-xl"
          style={{
            backgroundImage:
              "linear-gradient(152.36deg, rgba(207, 200, 247, 0.16) 23%, rgba(255, 255, 255, 0.16) 49.17%)",
          }}
        >
          {/* 상단 흰 오버레이 */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[95px] bg-surface-light" />

          {/* 2단 레이아웃 */}
          <div className="relative flex flex-1 gap-moaft-gap-xxl overflow-hidden px-moaft-padding-xxxl">

            {/* 왼쪽: 프로필 패널 */}
            <div className="flex w-[320px] shrink-0 flex-col gap-moaft-gap-xl self-start">
              <div className="flex flex-col gap-moaft-gap-l">
                <Avatar
                  fallbackSrc={defaultAvatar}
                  alt={`${profile.nickname} 프로필 이미지`}
                  size="L"
                />
                <div className="flex flex-col gap-moaft-gap-l">
                  <div className="flex flex-col gap-moaft-gap-s">
                    <p className="typo-ko-title-1-semibold text-fg-neutral-title break-keep">
                      {profile.nickname}
                    </p>
                    <div className="flex items-center gap-moaft-gap-s">
                      <span className="typo-eng-body-medium text-fg-neutral-description whitespace-nowrap">
                        @{profile.handle}
                      </span>
                      <Badge
                        label={isPrivate ? "비공개 프로필" : "공개 프로필"}
                        leadingIcon={false}
                        type="outline"
                        size="S"
                      />
                    </div>
                  </div>
                  {!isPrivate && (
                    <>
                      {profile.bio ? (
                        <p className="typo-ko-body-regular text-fg-neutral-description">
                          {profile.bio}
                        </p>
                      ) : (
                        <p className="typo-ko-body-regular text-fg-neutral-caption">
                          작성된 소개가 없어요.
                        </p>
                      )}
                      {profile.tags.length > 0 && (
                        <div className="flex flex-wrap gap-moaft-gap-xs">
                          {profile.tags.map((tag) => (
                            <TagChip key={tag} label={tag} removeButton={false} />
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
              {!isPrivate && profile.links.length > 0 && (
                <div className="flex w-full flex-col gap-moaft-gap-xs rounded-moaft-m border border-border-neutral-weak bg-surface-light px-moaft-padding-s py-moaft-padding-xs">
                  {profile.links.map((link) => (
                    <ProfileLinkItem key={link.label} label={link.label} href={link.href} />
                  ))}
                </div>
              )}
            </div>

            {/* 오른쪽: 기록 목록 또는 빈 상태 */}
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
              {/* 상단 여백 */}
              <div className="h-[124px] shrink-0" />

              {isPrivate ? (
                /* 비공개 프로필 — 열람 불가 안내 */
                <div className="flex flex-1 flex-col items-center justify-center gap-moaft-gap-m">
                  <div className="flex size-[42px] items-center justify-center rounded-moaft-full bg-surface-light">
                    <img src={iconViewOff} alt="" aria-hidden="true" className="size-6" />
                  </div>
                  <div className="flex flex-col items-center gap-moaft-gap-s text-center">
                    <p className="typo-ko-body-semibold text-fg-neutral-description">
                      확인 가능한 기록이 없어요
                    </p>
                    <p className="typo-ko-label-2-regular text-fg-neutral-caption">
                      작성자가 프로필을 공개하지 않았어요.
                    </p>
                  </div>
                </div>
              ) : hasError ? (
                /* 에러 상태 */
                <div className="flex flex-1 flex-col items-center justify-center gap-moaft-gap-m overflow-hidden rounded-moaft-m border-2 border-dashed border-border-neutral-default px-moaft-padding-xxl py-moaft-padding-xxxl">
                  <img src={iconWarning} alt="" aria-hidden="true" className="size-6" />
                  <div className="flex flex-col items-center gap-moaft-gap-s text-center">
                    <p className="typo-ko-body-semibold text-fg-neutral-description">
                      기록 목록을 불러오지 못했어요
                    </p>
                    <p className="typo-ko-label-2-regular text-fg-neutral-caption">
                      네트워크 상태를 확인하고 다시 시도해 주세요
                    </p>
                  </div>
                  <button
                    type="button"
                    className="flex h-9 min-w-14 items-center justify-center rounded-moaft-s bg-fill-primary-assistive px-moaft-padding-l py-moaft-padding-s typo-ko-label-2-medium text-fg-primary-default"
                    onClick={() => {}}
                  >
                    다시 시도
                  </button>
                </div>
              ) : (
                /* 공개 기록 목록 */
                <div
                  data-lenis-prevent-wheel
                  className="flex-1 overflow-y-auto"
                >
                  <div className="flex flex-col gap-moaft-gap-l py-moaft-gap-l">
                    <div className="flex flex-wrap gap-moaft-gap-m">
                      {records.map((record) => (
                        <RecordCard
                          key={record.id}
                          title={record.title}
                          date={record.date}
                          type="personal"
                          onClick={() => {}}
                        />
                      ))}
                    </div>
                    <div className="flex justify-center">
                      <PageNavigation
                        currentPage={currentPage}
                        totalPages={3}
                        onPageChange={setCurrentPage}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
