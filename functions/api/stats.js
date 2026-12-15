javascript
export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare("SELECT color, count FROM votes").all();
  
  const stats = { red: 0, blue: 0 };
  for (const row of results) {
    if (row.color === 'red') stats.red = row.count;
    if (row.color === 'blue') stats.blue = row.count;
  }

  return new Response(JSON.stringify(stats), {
    headers: { 
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}
