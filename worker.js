export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Сброс голосов через браузер: просто открой сайт с ?reset=myreset67
    if (url.searchParams.has('reset')) {
      const token = url.searchParams.get('reset');
      if (token === (env.ADMIN_TOKEN || 'myreset67')) {
        await env.DB.prepare("UPDATE votes SET count = 0").run();
        return Response.json({ ok: true, message: "Голоса сброшены" });
      }
      return Response.json({ error: "Неверный токен сброса" }, { status: 401 });
    }

    if (url.pathname === '/api/stats' && request.method === 'GET') {
      const { results } = await env.DB.prepare("SELECT color, count FROM votes").all();
      const stats = { red: 0, blue: 0 };
      for (const row of results) {
        if (row.color === 'red') stats.red = row.count;
        if (row.color === 'blue') stats.blue = row.count;
      }
      return new Response(JSON.stringify(stats), {
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
      });
    }

    if (url.pathname === '/api/vote' && request.method === 'POST') {
      try {
        const { color } = await request.json();
        if (color !== 'red' && color !== 'blue') {
          return Response.json({ error: "Invalid color" }, { status: 400 });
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
          headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
        });
      } catch (err) {
        return Response.json({ error: err.message }, { status: 500 });
      }
    }

    // Все остальные запросы отдаём как статику из папки public
    return env.ASSETS.fetch(request);
  }
};
