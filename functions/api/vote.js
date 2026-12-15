javascript
export async function onRequestPost({ request, env }) {
  try {
    const { color } = await request.json();
    if (color !== 'red' && color !== 'blue') {
      return new Response(JSON.stringify({ error: "Invalid color" }), { status: 400 });
    }

    await env.DB.prepare("UPDATE votes SET count = count + 1 WHERE color = ?")
      .bind(color)
      .run();

    const { results } = await env.DB.prepare("SELECT color, count FROM votes").all();
    const stats = { red: 0, blue: 0 };
    for (const row of results) {
      if (row.color === 'red') stats.red = row.count;
      if (row.color === 'blue') stats.blue = row.count;
    }

    return new Response(JSON.stringify(stats), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
