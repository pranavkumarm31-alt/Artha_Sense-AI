import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import * as React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "destructive" | "outline";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "secondary", size = "md", loading, children, disabled, ...props },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:pointer-events-none disabled:opacity-50",
          {
            "bg-brand text-slate-950 hover:bg-brand-hover shadow-sm font-semibold":
              variant === "primary",
            "bg-surface-2 text-fg hover:bg-surface-3 border border-border": variant === "secondary",
            "hover:bg-surface-2 text-fg-muted hover:text-fg": variant === "ghost",
            "bg-negative text-white hover:bg-red-600": variant === "destructive",
            "border border-border bg-transparent hover:bg-surface-2 text-fg": variant === "outline",
          },
          {
            "h-8 px-2.5 text-xs rounded-sm gap-1.5": size === "sm",
            "h-9 px-3.5 text-sm rounded gap-2": size === "md",
            "h-11 px-5 text-base rounded-lg gap-2.5": size === "lg",
            "h-9 w-9 p-0 rounded": size === "icon",
          },
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin text-current" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
