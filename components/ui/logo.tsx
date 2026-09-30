import Image from "next/image";

import { cn } from "@/lib/format";

/**
 * Brand wordmark: "GOOBAA" in glowing purple over "CLIENT" in white.
 * Both lines scale from a single font-size, so the whole lockup can be sized
 * with any Tailwind text-* class.
 */
const WORDMARK_TOP = "GOOBAA";
const WORDMARK_BOTTOM = "CLIENT";

type LogoProps = {
  variant?: "full" | "mark";
  priority?: boolean;
  className?: string;
  /** Rendered size of the G mark, only used by variant="mark". */
  width?: number;
  label?: string;
};

export default function Logo({
  variant = "full",
  priority = false,
  className,
  width = 34,
  label = "Gooba Client",
}: LogoProps) {
  if (variant === "mark") {
    return (
      <Image
        src="/assets/mark.png"
        alt={label}
        width={width}
        height={width}
        priority={priority}
        className={cn("h-auto w-auto", className)}
      />
    );
  }

  return (
    <span className={cn("wordmark", className)} role="img" aria-label={label} title={label}>
      <span className="wordmark-top" aria-hidden="true">
        {WORDMARK_TOP}
      </span>
      <span className="wordmark-bottom" aria-hidden="true">
        {WORDMARK_BOTTOM}
      </span>
    </span>
  );
}
