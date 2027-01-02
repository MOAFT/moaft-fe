import { useState } from "react";
import ActionButton from "../ui/ActionButton";

type RecordStartActionsProps = {
  canStart: boolean;
  canReset: boolean;
  onStart: () => void;
  onReset: () => Promise<void>;
};

export default function RecordStartActions({
  canStart,
  canReset,
  onStart,
  onReset,
}: RecordStartActionsProps) {
  const [isResetting, setIsResetting] = useState(false);

  const handleReset = async () => {
    if (isResetting) return;
    setIsResetting(true);
    try {
      await onReset();
    } catch (error) {
      console.error(error);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="flex w-[214px] self-end items-center justify-between rounded-moaft-full bg-gray-100 p-[6px] [&_button]:rounded-moaft-full">
      <button
        type="button"
        className="h-[52px] flex-1 typo-ko-label-1-medium text-fg-neutral-title hover:enabled:bg-fill-state-hover disabled:cursor-not-allowed disabled:text-fg-neutral-weak"
        disabled={!canReset || isResetting}
        onClick={handleReset}
      >
        초기화
      </button>
      <ActionButton
        label="시작하기"
        size="L"
        disabled={!canStart || isResetting}
        onClick={onStart}
      />
    </div>
  );
}
