import FilePreviewCard from "./cards/FilePreviewCard";

import textPlaceholder from "../../assets/records/text_placeholder.png";
import linkPlaceholder from "../../assets/records/link_placeholder.png";
import filePlaceholder from "../../assets/records/file_placeholder.png";

export type AiRecordType = "file" | "link" | "text" | "reference";

export type AiRecord = {
  id: string;
  type: AiRecordType;
  name: string;
  fileType: string;
  thumbnailSrc?: string;
};

type AiRecordListProps = {
  records: AiRecord[];
  onRemove: (id: string) => void;
};

function recordPreviewSrc(record: AiRecord): string {
  if (record.type === "reference" && record.thumbnailSrc) return record.thumbnailSrc;
  if (record.type === "link") return linkPlaceholder;
  if (record.type === "text") return textPlaceholder;
  return filePlaceholder;
}

export default function AiRecordList({ records, onRemove }: AiRecordListProps) {
  if (records.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-moaft-gap-s">
      {records.map((record) => (
        <FilePreviewCard
          key={record.id}
          fileName={record.name}
          fileType={record.fileType}
          previewSrc={recordPreviewSrc(record)}
          onRemove={() => onRemove(record.id)}
        />
      ))}
    </div>
  );
}
