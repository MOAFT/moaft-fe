import { BrowserRouter, Route, Routes } from "react-router-dom";
import LandingPage from "./pages/Landing/LandingPage";
import DiscoverPage from "./pages/Landing/DiscoverPage";
import FAQPage from "./pages/Landing/FAQPage";
import ProcessRecordInputPage from "./pages/Records/ProcessRecordInputPage";
import VariationRecordInputPage from "./pages/Records/VariationRecordInputPage";
import ProcessRecordAiReviewPage from "./pages/Records/ProcessRecordAiReviewPage";
import VariationRecordAiReviewPage from "./pages/Records/VariationRecordAiReviewPage";
import ProcessRecordEditPage from "./pages/Records/ProcessRecordEditPage";
import VariationRecordEditPage from "./pages/Records/VariationRecordEditPage";
import ProcessRecordSettingsPage from "./pages/Records/ProcessRecordSettingsPage";
import VariationRecordSettingsPage from "./pages/Records/VariationRecordSettingsPage";
import ProcessRecordViewPage from "./pages/Records/ProcessRecordViewPage";
import VariationRecordViewPage from "./pages/Records/VariationRecordViewPage";
import ProcessShareRecordPage from "./pages/Records/ProcessShareRecordPage";
import VariationShareRecordPage from "./pages/Records/VariationShareRecordPage";
import SignUpPage from "./pages/Auth/SignUpPage";
import PlaceholderPage from "./pages/Placeholder/PlaceholderPage";
import HomePage from "./pages/Home/HomePage";
import LibraryPage from "./pages/Library/LibraryPage";
import ExplorePage from "./pages/Explore/ExplorePage";
import MypagePage from "./pages/Mypage/MypagePage";
import MypageEditPage from "./pages/Mypage/MypageEditPage";
import SettingsPage from "./pages/Settings/SettingsPage";
import CreatorProfilePage from "./pages/Creators/CreatorProfilePage";
import { ROUTES } from "./routes";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ===== 랜딩·인증 ===== */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<PlaceholderPage title="로그인" />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/faq" element={<FAQPage />} />

        {/* ===== 메인 ===== */}
        <Route path={ROUTES.home} element={<HomePage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/explore" element={<ExplorePage />} />

        {/* ===== 제작 과정 기록하기: 자료 입력 → 기록 정리하기 → 내용 편집하기 → 설정 및 미리보기 ===== */}
        <Route path={ROUTES.process.input}>
          <Route index element={<ProcessRecordInputPage />} />
          <Route
            path={ROUTES.process.aiReview}
            element={<ProcessRecordAiReviewPage />}
          />
          <Route
            path={ROUTES.process.edit}
            element={<ProcessRecordEditPage />}
          />
          <Route
            path={ROUTES.process.settings}
            element={<ProcessRecordSettingsPage />}
          />
        </Route>

        {/* ===== 생성 모음 기록하기: 자료 입력 → 기록 정리하기 → 내용 편집하기 → 설정 및 미리보기 ===== */}
        <Route path={ROUTES.variation.input}>
          <Route index element={<VariationRecordInputPage />} />
          <Route
            path={ROUTES.variation.aiReview}
            element={<VariationRecordAiReviewPage />}
          />
          <Route
            path={ROUTES.variation.edit}
            element={<VariationRecordEditPage />}
          />
          <Route
            path={ROUTES.variation.settings}
            element={<VariationRecordSettingsPage />}
          />
        </Route>

        {/* ===== 저장된 기록 상세·수정, 공유 ===== */}
        <Route
          path={ROUTES.process.detailPattern}
          element={<ProcessRecordViewPage />}
        />
        <Route
          path={ROUTES.process.editPattern}
          element={<ProcessRecordEditPage />}
        />
        <Route
          path={ROUTES.variation.detailPattern}
          element={<VariationRecordViewPage />}
        />
        <Route
          path={ROUTES.variation.editPattern}
          element={<PlaceholderPage title="생성 모음 기록 수정" />}
        />
        <Route
          path={ROUTES.process.sharePattern}
          element={<ProcessShareRecordPage />}
        />
        <Route
          path={ROUTES.variation.sharePattern}
          element={<VariationShareRecordPage />}
        />

        {/* ===== 제작자·마이페이지 ===== */}
        <Route path="/creators/:creatorId" element={<CreatorProfilePage />} />
        <Route path="/mypage" element={<MypagePage />} />
        <Route path="/mypage/edit" element={<MypageEditPage />} />
        <Route
          path="/mypage/preview"
          element={<PlaceholderPage title="프로필 미리보기" />}
        />
        <Route
          path="/mypage/privacy"
          element={<PlaceholderPage title="프로필 공개 설정" />}
        />

        {/* ===== 설정 ===== */}
        <Route
          path="/settings/login-info"
          element={<SettingsPage />}
        />
        <Route
          path="/settings/login-info/withdrawal"
          element={<PlaceholderPage title="회원탈퇴" />}
        />
        <Route
          path="/settings/policies"
          element={<PlaceholderPage title="약관·정책" />}
        />
        <Route
          path="/settings/policies/:policyId"
          element={<PlaceholderPage title="약관·정책 상세" />}
        />

        <Route
          path="*"
          element={<PlaceholderPage title="페이지를 찾을 수 없습니다" />}
        />
      </Routes>
    </BrowserRouter>
  );
}