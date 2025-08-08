// Absolute minimal test function
Deno.serve(() => {
  return new Response(JSON.stringify({ message: "Hello from edge function!" }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
});