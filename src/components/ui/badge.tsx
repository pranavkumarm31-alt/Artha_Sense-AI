import { cn } from "@/lib/utils";
import type * as React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "positive" | "negative" | "warning" | "info" | "forecast" | "outline";
  size?: "sm" | "md";
}

export function Badge({
  className,
  variant = "default",
  size = "sm",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-mono font-medium rounded-sm border tabular-nums transition-colors",
        {
          "px-1.5 py-0.5 text-2xs leading-tight": size === "sm",
          "px-2 py-0.5 text-xs": size === "md",
        },
        {
          "bg-surface-2 text-fg-muted border-border": variant === "default",
          "bg-positive/10 text-positive border-positive/30": variant === "positive",
          "bg-negative/10 text-negative border-negative/30": variant === "negative",
          "bg-warning/10 text-warning border-warning/30": variant === "warning",
          "bg-info/10 text-info border-info/30": variant === "info",
          "bg-forecast/10 text-forecast border-forecast/30": variant === "forecast",
          "bg-transparent text-fg-muted border-border": variant === "outline",
        },
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
