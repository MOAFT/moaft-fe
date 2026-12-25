import iconLink from "../../assets/icons/IconLink.svg";
import iconLinkOut from "../../assets/icons/IconLinkOut.svg";

type ProfileLinkItemProps = {
  label: string;
  href: string;
};

export default function ProfileLinkItem({ label, href }: ProfileLinkItemProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-10 w-full items-center justify-between rounded-moaft-s px-moaft-padding-xs py-moaft-gap-s hover:shadow-[inset_0_0_0_9999px_var(--color-fill-state-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-primary-default"
    >
      <span className="flex min-w-0 items-center gap-moaft-gap-s">
        <img src={iconLink} alt="" aria-hidden="true" className="size-5 shrink-0" />
        <span className="truncate typo-ko-label-2-medium text-fg-neutral-title">{label}</span>
      </span>
      <img src={iconLinkOut} alt="" aria-hidden="true" className="size-5 shrink-0" />
    </a>
  );
}
