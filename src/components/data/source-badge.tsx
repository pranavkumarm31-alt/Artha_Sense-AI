import { Badge } from "@/components/ui/badge";

export type SourceType = "official" | "calculated" | "model" | "live-web" | "state-des";

interface SourceBadgeProps {
  source: SourceType | string | null | undefined;
  className?: string;
}

export function SourceBadge({ source, className }: SourceBadgeProps) {
  if (!source) return null;

  const normalized = String(source).toLowerCase();

  if (normalized === "official" || normalized.includes("mospi") || normalized.includes("rbi")) {
    return (
      <Badge variant="positive" className={className}>
        Official MoSPI/RBI
      </Badge>
    );
  }

  if (normalized === "calculated") {
    return (
      <Badge variant="info" className={className}>
        Calculated YoY
      </Badge>
    );
  }

  if (normalized === "model" || normalized.includes("forecast") || normalized.includes("ai")) {
    return (
      <Badge variant="forecast" className={className}>
        Model Projection
      </Badge>
    );
  }

  if (normalized === "live-web") {
    return (
      <Badge variant="warning" className={className}>
        Live Web Feed
      </Badge>
    );
  }

  if (normalized.includes("state") || normalized.includes("des")) {
    return (
      <Badge variant="default" className={className}>
        State DES
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className={className}>
      {source}
    </Badge>
  );
}
