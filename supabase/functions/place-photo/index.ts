import "@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

export default {
  async fetch(req: Request) {
    if (req.method === "OPTIONS") {
      return new Response("ok", { headers: corsHeaders });
    }

    try {
      const { name, city } = await req.json();

      if (!name || !city) {
        return Response.json(
          { error: "name and city are required" },
          {
            status: 400,
            headers: corsHeaders,
          }
        );
      }

      const apiKey = Deno.env.get("GOOGLE_PLACES_API_KEY");

      if (!apiKey) {
        return Response.json(
          { error: "GOOGLE_PLACES_API_KEY is not configured" },
          {
            status: 500,
            headers: corsHeaders,
          }
        );
      }

      const searchResponse = await fetch(
        "https://places.googleapis.com/v1/places:searchText",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": apiKey,
            "X-Goog-FieldMask":
              "places.id,places.displayName,places.formattedAddress,places.photos",
          },
          body: JSON.stringify({
            textQuery: `${name}, ${city}`,
            maxResultCount: 1,
          }),
        }
      );

      if (!searchResponse.ok) {
        const details = await searchResponse.text();

        console.error("Google Places error:", details);

        return Response.json(
          {
            error: "Google Places request failed",
            details,
          },
          {
            status: searchResponse.status,
            headers: corsHeaders,
          }
        );
      }

      const searchData = await searchResponse.json();
      const place = searchData.places?.[0];

      if (!place) {
        return Response.json(
          {
            place_id: null,
            name: null,
            address: null,
            photo_url: null,
          },
          { headers: corsHeaders }
        );
      }

        const supabaseUrl = Deno.env.get("SUPABASE_URL");
        const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

        if (supabaseUrl && serviceRoleKey) {
          await fetch(
            `${supabaseUrl}/rest/v1/explore_places?name=ilike.${encodeURIComponent(name)}&city=eq.${encodeURIComponent(city)}`,
            {
              method: "PATCH",
              headers: {
                apikey: serviceRoleKey,
                Authorization: `Bearer ${serviceRoleKey}`,
                "Content-Type": "application/json",
                Prefer: "return=minimal",
              },
              body: JSON.stringify({
                google_place_id: place.id,
              }),
            }
          );
        }

      const photoName = place.photos?.[0]?.name ?? null;

      const photoUrl = photoName
        ? `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=500&key=${apiKey}`
        : null;

      return Response.json(
        {
          place_id: place.id,
          name: place.displayName?.text ?? name,
          address: place.formattedAddress ?? null,
          photo_url: photoUrl,
        },
        { headers: corsHeaders }
      );
    } catch (error) {
      console.error("place-photo error:", error);

      return Response.json(
        {
          error:
            error instanceof Error ? error.message : "Unknown error",
        },
        {
          status: 500,
          headers: corsHeaders,
        }
      );
    }
  },
};