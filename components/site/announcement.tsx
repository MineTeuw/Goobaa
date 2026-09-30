import { ArrowRightIcon } from "@/components/icons";
import type { Announcement, SiteSettings } from "@/lib/types";

type Props = {
  settings: SiteSettings;
};

export default function AnnouncementBar({ settings }: Props) {
  const announcement: Announcement | undefined = settings.announcement;
  if (!announcement?.enabled || !announcement.text) return null;

  const isExternal = announcement.link.startsWith("http");

  return (
    <div className="relative z-40 border-b border-white/[0.06] bg-gooba-900/30">
      <div className="container-page flex items-center justify-center gap-3 py-2.5 text-center">
        <p className="text-[12px] leading-snug text-mist-200 sm:text-[13px]">{announcement.text}</p>
        {announcement.link ? (
          <a
            href={announcement.link}
            {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-gooba-300 transition-colors hover:text-gooba-200"
          >
            {isExternal ? "Open" : "More"}
            <ArrowRightIcon className="size-3.5" />
          </a>
        ) : null}
      </div>
    </div>
  );
}