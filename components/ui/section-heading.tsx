import { cn } from "@/lib/format";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl", className)}>
      <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gooba-300">
        <span className="h-px w-6 bg-gradient-to-r from-transparent to-gooba-400" />
        {eyebrow}
        <span className="h-px w-6 bg-gradient-to-l from-transparent to-gooba-400" />
      </span>
      <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-mist-50 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-[0.95rem] leading-relaxed text-mist-300 sm:text-base">{description}</p>
      ) : null}
    </div>
  );
}