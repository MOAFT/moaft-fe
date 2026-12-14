import { useSearchParams } from "react-router-dom";
import PlaceholderPage from "./PlaceholderPage";

// 보관함 임시 화면: ?tab=saved 이면 저장한 기록, 아니면 작성·복제한 기록
export default function LibraryPlaceholderPage() {
  const [searchParams] = useSearchParams();
  const tab = searchParams.get("tab");

  const title =
    tab === "saved" ? "내가 저장한 기록" : "내가 작성한 기록·복제한 기록";

  return <PlaceholderPage title={title} />;
}
