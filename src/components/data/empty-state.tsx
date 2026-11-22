import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw, ServerCrash } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title = "No data available",
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center rounded-lg border border-border bg-surface-1 min-h-[220px]">
      <div className="h-10 w-10 rounded-full bg-surface-2 flex items-center justify-center text-fg-muted mb-3 border border-border">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold text-fg">{title}</h3>
      <p className="text-xs text-fg-muted max-w-sm mt-1">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  isServiceUnavailable?: boolean;
  onRetry?: () => void;
}

export function ErrorState({
  title,
  description,
  isServiceUnavailable = false,
  onRetry,
}: ErrorStateProps) {
  const displayTitle =
    title ||
    (isServiceUnavailable
      ? "Intelligence Service Not Configured (HTTP 503)"
      : "Data temporarily unavailable");

  const displayDescription =
    description ||
    (isServiceUnavailable
      ? "The ArthaSense Python service or PostgreSQL database is offline or INTELLIGENCE_API_TOKEN is not set. The core MoSPI dashboard remains functional."
      : "Could not retrieve records for this indicator. Check your network or retry.");

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center rounded-lg border border-border bg-surface-1 min-h-[220px]">
      <div className="h-10 w-10 rounded-full bg-surface-2 flex items-center justify-center text-warning mb-3 border border-border">
        <ServerCrash className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold text-fg">{displayTitle}</h3>
      <p className="text-xs text-fg-muted max-w-md mt-1">{displayDescription}</p>

      {isServiceUnavailable && (
        <div className="mt-4 p-2.5 rounded bg-surface-2 border border-border text-left font-mono text-2xs text-fg-muted max-w-sm">
          <p className="font-semibold text-fg">Quick Setup Hint:</p>
          <code className="block mt-1">uvicorn app.main:app --port 8000</code>
          <code className="block">Ensure INTELLIGENCE_API_TOKEN matches in .env.local</code>
        </div>
      )}

      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-4 gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Request
        </Button>
      )}
    </div>
  );
}
