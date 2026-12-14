import Dialog from "../../ui/Dialog";

type ExitDialogProps = {
  onSaveAndExit: () => void; // [임시저장하고 나가기] 클릭 시 실행. 임시저장 모달로 이어짐
  onLeaveWithoutSaving: () => void; // [저장하지 않고 나가기] 클릭 시 실행. 바로 이동
  onClose: () => void; // [X], ESC로 닫고 원래 화면으로 돌아가기
  saveDisabled?: boolean; // 임시저장 준비 전이면 true
};

// 기록 작성 중 사이드바 탭이나 헤더의 뒤로가기를 눌렀을 때 표시하는 이탈 확인 모달
export default function ExitDialog({
  onSaveAndExit,
  onLeaveWithoutSaving,
  onClose,
  saveDisabled = false,
}: ExitDialogProps) {
  return (
    <Dialog
      type="options"
      title="작성 중인 내용을 임시저장할까요?"
      description="저장하지 않고 나가면 작성 중인 내용이 사라져요."
      primaryLabel="임시저장하고 나가기"
      onPrimaryClick={onSaveAndExit}
      primaryDisabled={saveDisabled}
      secondaryLabel="저장하지 않고 나가기"
      onSecondaryClick={onLeaveWithoutSaving}
      onClose={onClose}
    />
  );
}
