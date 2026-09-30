import Image from "next/image";

import { cn } from "@/lib/format";

type LogoProps = {
  variant?: "full" | "mark";
  priority?: boolean;
  className?: string;
  width?: number;
};

/** Gooba Client wordmark, built from the supplied logo artwork. */
export default function Logo({ variant = "full", priority = false, className, width = 152 }: LogoProps) {
  if (variant === "mark") {
    return (
      <Image
        src="/assets/mark.png"
        alt="Gooba Client"
        width={width}
        height={width}
        priority={priority}
        className={cn("h-auto w-auto", className)}
      />
    );
  }
  return (
    <Image
      src="/assets/logo.png"
      alt="Gooba Client"
      width={width}
      height={Math.round(width * 0.4667)}
      priority={priority}
      className={cn("h-auto w-auto", className)}
    />
  );
}