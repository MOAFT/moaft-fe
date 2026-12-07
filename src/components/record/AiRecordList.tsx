import iconFile from "../../assets/icons/IconFile.svg";
import iconLink from "../../assets/icons/IconLink.svg";
import iconText from "../../assets/icons/IconText.svg";
import iconClose from "../../assets/icons/IconClose.svg";

export type AiRecordType = "file" | "link" | "text" | "reference";

export type AiRecord = {
  id: string;
  type: AiRecordType;
  name: string;
  fileType: string;
};

type AiRecordListProps = {
  records: AiRecord[];
  onRemove: (id: string) => void;
};

function recordIcon(type: AiRecordType): string {
  if (type === "link") return iconLink;
  if (type === "text") return iconText;
  return iconFile;
}

export default function AiRecordList({ records, onRemove }: AiRecordListProps) {
  if (records.length === 0) return null;

  return (
    <ul className="flex flex-col divide-y divide-border-neutral-weak">
      {records.map((record) => (
        <li
          key={record.id}
          className="flex h-12 items-center justify-between"
        >
          <div className="flex min-w-0 flex-1 items-center gap-moaft-gap-s">
            <img
              src={recordIcon(record.type)}
              alt=""
              aria-hidden="true"
              className="size-5 shrink-0"
            />
            <span className="typo-ko-label-1-medium text-fg-neutral-title truncate">
              {record.name}
            </span>
            <span className="typo-ko-label-2-regular text-fg-neutral-weak shrink-0">
              {record.fileType}
            </span>
          </div>
          <button
            type="button"
            aria-label={`${record.name} 삭제`}
            onClick={() => onRemove(record.id)}
            className="flex size-6 shrink-0 items-center justify-center"
          >
            <img src={iconClose} alt="" aria-hidden="true" className="size-5" />
          </button>
        </li>
      ))}
    </ul>
  );
}
