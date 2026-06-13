import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeProps = React.HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "secondary";
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variant === "default"
          ? "border-transparent bg-cyan-700 text-white"
          : "border-slate-200 bg-slate-100 text-slate-700",
        className,
      )}
      {...props}
    />
  );
}
