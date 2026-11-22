"use client";

import { ResearchAssistant } from "@/components/research-assistant";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ResearchContent() {
  const searchParams = useSearchParams();
  const initialQuestion = searchParams.get("q") ?? undefined;

  return <ResearchAssistant initialQuestion={initialQuestion} />;
}

export default function ResearchPage() {
  return (
    <div className="space-y-4">
      <Suspense
        fallback={
          <div className="p-8 text-xs font-mono text-fg-muted">Loading Research Assistant...</div>
        }
      >
        <ResearchContent />
      </Suspense>
    </div>
  );
}
