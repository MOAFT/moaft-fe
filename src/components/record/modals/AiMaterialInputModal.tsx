import { useState } from "react";

import SheetHeader from "../../ui/SheetHeader";
import TextArea from "../../ui/TextArea";
import TextField from "../../ui/TextField";
import ActionButton from "../../ui/ActionButton";

type AiMaterialInputModalProps = {
  type: "text" | "link";
  onConfirm: (value: string) => void;
  onClose: () => void;
  description?: string; // 기본 설명 대신 보여줄 문구 (결과물 추가처럼 쓰임새가 다를 때)
  validate?: (value: string) => string; // 추가 전에 검사. 오류 문구를 돌려주면 추가하지 않고 표시
};

const config = {
  text: {
    title: "텍스트 추가",
    description: "내용을 입력하거나 붙여넣으세요",
    placeholder: "프롬프트, 대화 기록",
    label: "AI 텍스트 자료",
  },
  link: {
    title: "링크 추가",
    description: "AI와의 대화기록을 첨부할 수 있어요",
    placeholder: "링크를 붙여넣어주세요",
    label: "AI 링크 자료",
  },
};

export default function AiMaterialInputModal({
  type,
  onConfirm,
  onClose,
  description: descriptionOverride,
  validate,
}: AiMaterialInputModalProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const { title, placeholder, label } = config[type];
  const description = descriptionOverride ?? config[type].description;

  const handleConfirm = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const message = validate?.(trimmed) ?? "";
    if (message) {
      setError(message);
      return;
    }
    onConfirm(trimmed);
  };

  const handleChange = (next: string) => {
    setValue(next);
    if (error) setError("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex w-full max-w-[640px] flex-col gap-moaft-gap-m rounded-moaft-l bg-surface-light p-moaft-padding-xl"
      >
        <SheetHeader title={title} description={description} onClose={onClose} />

        {type === "text" ? (
          <TextArea
            id="ai-material-text-input"
            label={label}
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            showLabel={false}
            showCaption={false}
            showCounter={false}
          />
        ) : (
          <TextField
            id="ai-material-link-input"
            label={label}
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            showLabel={false}
            showCaption={Boolean(error)}
            errorMessage={error || undefined}
          />
        )}

        <div className="flex justify-end">
          <ActionButton
            label="추가하기"
            variant="tertiary"
            disabled={!value.trim()}
            onClick={handleConfirm}
          />
        </div>
      </section>
    </div>
  );
}
