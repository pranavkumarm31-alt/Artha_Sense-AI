import { type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const token = process.env.INTELLIGENCE_API_TOKEN;
  const serviceUrl = process.env.INTELLIGENCE_SERVICE_URL?.replace(/\/+$/, "");
  if (!token || !serviceUrl) {
    return NextResponse.json(
      { error: "Intelligence service is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { searchParams } = new URL(request.url);
  const view = searchParams.get("view") ?? "list";
  const state = searchParams.get("state");
  const indicator = searchParams.get("indicator") ?? "gsdp_growth";
  const horizon = Number(searchParams.get("horizon") ?? 3);
  const modelName = searchParams.get("model") ?? "auto";

  try {
    let url: string;
    let method = "GET";
    let body: string | undefined;

    if (view === "history" && state) {
      url = `${serviceUrl}/v1/states/${state}/history`;
    } else if (view === "forecast" && state) {
      url = `${serviceUrl}/v1/states/${state}/forecast`;
      method = "POST";
      body = JSON.stringify({ indicator, horizon, model_name: modelName });
    } else {
      url = `${serviceUrl}/v1/states`;
    }

    const response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body } : {}),
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });

    const payload = await response.json().catch(() => null);
    return NextResponse.json(
      response.ok ? payload : { error: payload?.detail ?? "State intelligence query failed." },
      { status: response.status, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[Decisions API] State intelligence query unavailable:", error);
    return NextResponse.json(
      { error: "State intelligence service is unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: NextRequest) {
  const token = process.env.INTELLIGENCE_API_TOKEN;
  const serviceUrl = process.env.INTELLIGENCE_SERVICE_URL?.replace(/\/+$/, "");
  if (!token || !serviceUrl) {
    return NextResponse.json(
      { error: "Intelligence service is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const body = await request.json();

    let url: string;
    let payloadBody: string;

    if (body.action === "forecast" && body.state) {
      url = `${serviceUrl}/v1/states/${body.state}/forecast`;
      payloadBody = JSON.stringify({
        indicator: body.indicator ?? "gsdp_growth",
        horizon: body.horizon ?? 3,
        model_name: body.model_name ?? "auto",
      });
    } else {
      url = `${serviceUrl}/v1/states/compare`;
      payloadBody = JSON.stringify(body);
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: payloadBody,
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null);
    return NextResponse.json(
      response.ok ? payload : { error: payload?.detail ?? "State request failed." },
      { status: response.status, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[Decisions API] State request unavailable:", error);
    return NextResponse.json(
      { error: "State service is unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
