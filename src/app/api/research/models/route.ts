import { NextResponse } from "next/server";

export async function GET() {
  const token = process.env.INTELLIGENCE_API_TOKEN;
  const serviceUrl = process.env.INTELLIGENCE_SERVICE_URL?.replace(/\/+$/, "");
  if (!token || !serviceUrl) {
    return NextResponse.json({
      provider: "standalone",
      status: "deterministic_grounding",
      active_model: "Grounded Evidence Synthesizer",
      available_models: ["Grounded Evidence Synthesizer"],
      details: { message: "Intelligence service token or URL is not configured." },
    });
  }

  try {
    const response = await fetch(`${serviceUrl}/v1/research/models`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(5_000),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      return NextResponse.json({
        provider: "standalone",
        status: "deterministic_grounding",
        active_model: "Grounded Evidence Synthesizer",
        available_models: ["Grounded Evidence Synthesizer"],
        details: { message: payload?.detail ?? "Model status unavailable." },
      });
    }
    return NextResponse.json(payload, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.warn("[Research API] Model status check fell back to standalone:", error);
    return NextResponse.json({
      provider: "standalone",
      status: "deterministic_grounding",
      active_model: "Grounded Evidence Synthesizer",
      available_models: ["Grounded Evidence Synthesizer"],
      details: { message: "Backend offline or unreachable. Standalone grounded engine active." },
    });
  }
}
