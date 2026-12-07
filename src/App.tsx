import {
  BrowserRouter,
  Route,
  Routes,
  useSearchParams,
} from "react-router-dom";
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
import ShareRecordPage from "./pages/Records/ShareRecordPage";
import SignUpPage from "./pages/Auth/SignUpPage";
import { ROUTES } from "./routes";

function PlaceholderPage({ title }: { title: string }) {
  return (
    <main>
      <h1>{title}</h1>
      <p>라우팅 확인용 임시 화면입니다.</p>
    </main>
  );
}

function LibraryPlaceholder() {
  const [searchParams] = useSearchParams();
  const tab = searchParams.get("tab");

  const title =
    tab === "saved" ? "내가 저장한 기록" : "내가 작성한 기록·복제한 기록";

  return <PlaceholderPage title={title} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<PlaceholderPage title="로그인" />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/home" element={<PlaceholderPage title="홈" />} />

        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/faq" element={<FAQPage />} />

        <Route path="/library" element={<LibraryPlaceholder />} />
        <Route path="/explore" element={<PlaceholderPage title="탐색" />} />

        <Route path={ROUTES.process.input} element={<ProcessRecordInputPage />} />
        <Route path={ROUTES.variation.input} element={<VariationRecordInputPage />} />
        <Route
          path={ROUTES.process.aiReview}
          element={<ProcessRecordAiReviewPage />}
        />
        <Route
          path={ROUTES.variation.aiReview}
          element={<VariationRecordAiReviewPage />}
        />
        <Route path={ROUTES.process.edit} element={<ProcessRecordEditPage />} />
        <Route
          path={ROUTES.variation.edit}
          element={<VariationRecordEditPage />}
        />
        <Route
          path={ROUTES.process.settings}
          element={<ProcessRecordSettingsPage />}
        />
        <Route
          path={ROUTES.variation.settings}
          element={<VariationRecordSettingsPage />}
        />
        <Route
          path={ROUTES.process.editPattern}
          element={<ProcessRecordEditPage />}
        />
        <Route path={ROUTES.process.detailPattern} element={<ProcessRecordViewPage />} />
        <Route
          path={ROUTES.variation.editPattern}
          element={<PlaceholderPage title="생성 모음 기록 수정" />}
        />
        <Route
          path={ROUTES.variation.detailPattern}
          element={<PlaceholderPage title="생성 모음 기록 상세" />}
        />
        <Route
          path="/share/:shareId"
          element={<ShareRecordPage />}
        />

        <Route
          path="/creators/:creatorId"
          element={<PlaceholderPage title="제작자 프로필" />}
        />

        <Route
          path="/mypage"
          element={<PlaceholderPage title="마이페이지" />}
        />
        <Route
          path="/mypage/edit"
          element={<PlaceholderPage title="프로필 수정" />}
        />
        <Route
          path="/mypage/preview"
          element={<PlaceholderPage title="프로필 미리보기" />}
        />
        <Route
          path="/mypage/privacy"
          element={<PlaceholderPage title="프로필 공개 설정" />}
        />

        <Route
          path="/settings/login-info"
          element={<PlaceholderPage title="로그인 정보" />}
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
