import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={cn(
        "rounded border border-border bg-surface-1 shadow-sm transition-all",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "" }: CardProps) {
  return (
    <div
      className={cn(
        "px-5 py-4 border-b border-border flex items-center justify-between",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children, className = "" }: CardProps) {
  return (
    <h3 className={cn("text-sm font-semibold text-fg tracking-tight", className)}>{children}</h3>
  );
}

export function CardContent({ children, className = "" }: CardProps) {
  return <div className={cn("p-5", className)}>{children}</div>;
}
