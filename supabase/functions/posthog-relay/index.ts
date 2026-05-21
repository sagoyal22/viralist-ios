import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const POSTHOG_KEY = Deno.env.get("POSTHOG_KEY") || "phc_zvJwRPjkb4mpFvgWAMnKRD2ULbm3ZJ6PxgiLsniWkaUU";
const POSTHOG_HOST = Deno.env.get("POSTHOG_HOST") || "https://us.i.posthog.com";
const ALLOWED_EVENTS = new Set([
  "post_submission_failed",
  "reward_redemption_failed",
  "time_reward_viewed_to_redeemed",
]);

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders, status: 204 });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
      headers: { "content-type": "application/json", ...corsHeaders },
      status: 405,
    });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const event = typeof body.event === "string" ? body.event : "";
    if (!ALLOWED_EVENTS.has(event)) {
      return new Response(JSON.stringify({ ok: false, error: "Event not allowed" }), {
        headers: { "content-type": "application/json", ...corsHeaders },
        status: 400,
      });
    }

    const distinctId = typeof body.distinct_id === "string" && body.distinct_id
      ? body.distinct_id
      : crypto.randomUUID();
    const properties = body.properties && typeof body.properties === "object" ? body.properties : {};

    const response = await fetch(`${POSTHOG_HOST}/capture/`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        api_key: POSTHOG_KEY,
        event,
        distinct_id: distinctId,
        properties: {
          ...properties,
          source: properties.source || "posthog_relay",
          relayed_via_edge_function: true,
        },
      }),
    });

    const text = await response.text();
    if (!response.ok) {
      console.error("PostHog relay failed", response.status, text);
      return new Response(JSON.stringify({ ok: false, error: "PostHog rejected event" }), {
        headers: { "content-type": "application/json", ...corsHeaders },
        status: 502,
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { "content-type": "application/json", ...corsHeaders },
      status: 200,
    });
  } catch (error) {
    console.error("PostHog relay error", error);
    return new Response(JSON.stringify({ ok: false, error: "Internal server error" }), {
      headers: { "content-type": "application/json", ...corsHeaders },
      status: 500,
    });
  }
});