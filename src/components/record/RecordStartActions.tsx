import { useState } from "react";

import DualButton from "../ui/DualButton";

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
    <DualButton
      primaryLabel="작성하기"
      secondaryLabel="초기화"
      primaryDisabled={!canStart || isResetting}
      secondaryDisabled={!canReset || isResetting}
      onPrimaryClick={onStart}
      onSecondaryClick={handleReset}
      className="self-end"
    />
  );
}