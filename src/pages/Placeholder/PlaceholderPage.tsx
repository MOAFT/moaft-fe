type PlaceholderPageProps = {
  title: string; // 화면 제목
};

// 아직 만들지 않은 화면에 연결해 두는 임시 화면
export default function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <main>
      <h1>{title}</h1>
      <p>라우팅 확인용 임시 화면입니다.</p>
    </main>
  );
}
