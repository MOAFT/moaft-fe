
import handleIcon from "../../assets/icons/Handle.svg";

type HandleProps = {
  className?: string;
};

export default function Handle({ className = "" }: HandleProps) {
  return (
    <img
      src={handleIcon}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`block h-[10px] w-5 max-w-none shrink-0 ${className}`}
    />
  );
}
