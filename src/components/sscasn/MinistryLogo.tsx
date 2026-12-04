import { Building2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface MinistryLogoProps {
  src: string;
  alt: string;
  sizeClassName?: string;
  className?: string;
}

export function MinistryLogo({
  src,
  alt,
  sizeClassName = "h-11 w-11",
  className,
}: MinistryLogoProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn(
        "shrink-0 rounded-xl border border-slate-200/80 bg-white p-1.5 flex items-center justify-center overflow-hidden shadow-xs",
        sizeClassName,
        className,
      )}
    >
      {failed || !src ? (
        <Building2 className="h-1/2 w-1/2 text-slate-400" aria-hidden="true" />
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      )}
    </div>
  );
}
