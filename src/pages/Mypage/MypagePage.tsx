import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/layout/Sidebar";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import FilterChip from "../../components/ui/FilterChip";
import Divider from "../../components/ui/Divider";
import TagChip from "../../components/ui/TagChip";
import RecordCard from "../../components/record/cards/RecordCard";
import PageNavigation from "../../components/ui/PageNavigation";
import ActionButton from "../../components/ui/ActionButton";
import ProfileLinkItem from "../../components/mypage/ProfileLinkItem";
import ProfileCompleteCard from "../../components/mypage/ProfileCompleteCard";

import defaultAvatar from "../../assets/icons/default_avatar.png";
import { ROUTES } from "../../routes";
import { MOCK_MYPAGE_PROFILE, MOCK_MYPAGE_RECORDS } from "../../mocks/mypage";

type RecordTab = "public" | "private";

export default function MypagePage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<RecordTab>("public");
  const [currentPage, setCurrentPage] = useState(1);

  const profile = MOCK_MYPAGE_PROFILE;
  const filteredRecords = MOCK_MYPAGE_RECORDS.filter((r) =>
    activeTab === "public" ? r.isPublic : !r.isPublic,
  );

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar
        profileSrc={defaultAvatar}
        onBrandClick={() => navigate(ROUTES.home)}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* 페이지 헤더 */}
        <header className="flex h-[84px] shrink-0 items-center bg-surface-light px-moaft-padding-xxl">
          <h1 className="typo-ko-heading-1-bold text-fg-neutral-title">내 프로필</h1>
        </header>

        {/* 콘텐츠 영역: 그라데이션 배경, 고정 높이 */}
        <div
          className="relative flex min-h-0 flex-1 flex-col overflow-hidden px-moaft-padding-xxl py-moaft-gap-xl"
          style={{
            backgroundImage:
              "linear-gradient(150.7deg, rgba(207, 200, 247, 0.16) 23%, rgba(255, 255, 255, 0.16) 49.17%)",
          }}
        >
          {/* 상단 흰 오버레이 */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[95px] bg-surface-light" />

          {/* 2단 레이아웃 */}
          <div className="relative flex flex-1 gap-moaft-gap-xxl overflow-hidden px-moaft-padding-xxxl">

            {/* 왼쪽: 프로필 패널 (고정, 스크롤 없음) */}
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
                        label={profile.isPublic ? "공개 프로필" : "비공개 프로필"}
                        leadingIcon={false}
                        type="outline"
                        size="S"
                      />
                    </div>
                  </div>
                  {profile.bio && (
                    <p className="typo-ko-body-regular text-fg-neutral-description">
                      {profile.bio}
                    </p>
                  )}
                  {profile.tags.length > 0 && (
                    <div className="flex flex-wrap gap-moaft-gap-xs">
                      {profile.tags.map((tag) => (
                        <TagChip key={tag} label={tag} removeButton={false} />
                      ))}
                    </div>
                  )}
                  {!profile.profileFilled && <ProfileCompleteCard />}
                </div>
              </div>
              {profile.profileFilled && profile.links.length > 0 && (
                <div className="flex w-full flex-col gap-moaft-gap-xs rounded-moaft-m border border-border-neutral-weak bg-surface-light px-moaft-padding-s py-moaft-padding-xs">
                  {profile.links.map((link) => (
                    <ProfileLinkItem key={link.label} label={link.label} href={link.href} />
                  ))}
                </div>
              )}
              {profile.profileFilled && (
                <ActionButton label="프로필 편집" href="/mypage/edit" fullWidth />
              )}
            </div>

            {/* 오른쪽: 필터 탭 고정 + 카드만 스크롤 */}
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
              {/* 상단 여백 */}
              <div className="h-[124px] shrink-0" />

              {/* 필터 탭 (고정) */}
              <div className="flex shrink-0 flex-col gap-moaft-gap-m">
                <div className="flex gap-moaft-gap-s">
                  <FilterChip
                    label="공개 기록"
                    selected={activeTab === "public"}
                    onClick={() => { setActiveTab("public"); setCurrentPage(1); }}
                  />
                  <FilterChip
                    label="비공개 기록"
                    selected={activeTab === "private"}
                    onClick={() => { setActiveTab("private"); setCurrentPage(1); }}
                  />
                </div>
                <Divider />
              </div>

              {/* 카드 목록 + 페이지네이션 (이 영역만 스크롤) */}
              <div
                data-lenis-prevent-wheel
                className="flex-1 overflow-y-auto"
              >
                <div className="flex flex-col gap-moaft-gap-l py-moaft-gap-l">
                  <div className="flex flex-wrap gap-moaft-gap-m">
                    {filteredRecords.map((record) => (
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
                      totalPages={9}
                      onPageChange={setCurrentPage}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
