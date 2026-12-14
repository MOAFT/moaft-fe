import iconClose from "../../../assets/icons/IconClose.svg";

type ImagePreviewModalProps = {
  src: string; // 확대해서 보여줄 이미지 주소
  alt: string; // 이미지 대체 텍스트
  onClose: () => void; // 바깥 영역이나 닫기 버튼을 눌렀을 때 실행
};

// 결과물 이미지를 화면 가운데에 크게 보여주는 모달
export default function ImagePreviewModal({
  src,
  alt,
  onClose,
}: ImagePreviewModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="결과물 미리보기"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-8"
    >
      <div
        className="relative flex max-h-full max-w-full items-center justify-center"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          aria-label="미리보기 닫기"
          onClick={onClose}
          className="absolute -right-12 -top-12 flex size-10 items-center justify-center rounded-full bg-surface-light"
        >
          <img src={iconClose} alt="" aria-hidden="true" className="size-6" />
        </button>

        <img
          src={src}
          alt={alt}
          className="max-h-[85vh] max-w-[85vw] rounded-moaft-m object-contain"
        />
      </div>
    </div>
  );
}
