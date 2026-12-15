export async function onRequestPost({ request, env }) {
  const token = request.headers.get("X-Admin-Token");
  
  if (!token || token !== env.ADMIN_TOKEN) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { 
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }

  await env.DB.prepare("UPDATE votes SET count = 0").run();

  return new Response(JSON.stringify({ ok: true, message: "Votes reset" }), {
    headers: { "Content-Type": "application/json" }
  });
}
