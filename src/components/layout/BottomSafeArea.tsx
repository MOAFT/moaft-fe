
type BottomSafeAreaProps = {
  className?: string;
};

export default function BottomSafeArea({
  className = "",
}: BottomSafeAreaProps) {
  return (
    <div
      aria-hidden="true"
      className={`h-[34px] w-full shrink-0 bg-surface-light ${className}`}
    />
  );
}
