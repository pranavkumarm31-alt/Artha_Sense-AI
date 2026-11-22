import { Badge } from "@/components/ui/badge";

export type AnomalySeverity = "critical" | "high" | "medium" | "low" | "none";

interface SeverityBadgeProps {
  severity: AnomalySeverity | string | null | undefined;
  className?: string;
}

export function SeverityBadge({ severity, className }: SeverityBadgeProps) {
  if (!severity) return null;

  const normalized = String(severity).toLowerCase();

  switch (normalized) {
    case "critical":
      return (
        <Badge variant="negative" className={className}>
          CRITICAL
        </Badge>
      );
    case "high":
      return (
        <Badge variant="negative" className={className}>
          HIGH
        </Badge>
      );
    case "medium":
      return (
        <Badge variant="warning" className={className}>
          MEDIUM
        </Badge>
      );
    case "low":
      return (
        <Badge variant="info" className={className}>
          LOW
        </Badge>
      );
    default:
      return (
        <Badge variant="default" className={className}>
          {severity.toUpperCase()}
        </Badge>
      );
  }
}
