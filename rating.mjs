const headers = { "content-type": "application/json; charset=utf-8" };
const json = (data, status=200) => new Response(JSON.stringify(data), { status, headers });

export default async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const webhook = process.env.DISCORD_RATING_WEBHOOK || "";
  if (!webhook.startsWith("https://discord.com/api/webhooks/"))
    return json({ error: "Webhook Discord belum dikonfigurasi di Netlify Environment Variables." }, 503);

  try {
    const body = await request.json();
    const stars = Number(body.stars);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5)
      return json({ error: "Rating harus 1–5 bintang." }, 400);

    const name = String(body.name || "Pelanggan").slice(0, 60);
    const comment = String(body.comment || "Tidak ada komentar").slice(0, 800);
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        allowed_mentions: { parse: [] },
        embeds: [{
          title: "⭐ Rating 77 SHOP",
          color: 12632256,
          fields: [
            { name: "Nama", value: name || "Pelanggan", inline: true },
            { name: "Rating", value: "⭐".repeat(stars), inline: true },
            { name: "Ulasan", value: comment || "Tidak ada komentar" }
          ],
          timestamp: new Date().toISOString(),
          footer: { text: "77 SHOP" }
        }]
      })
    });
    if (!response.ok) return json({ error: "Discord gagal menerima rating. Coba lagi nanti." }, 502);
    return json({ ok: true });
  } catch {
    return json({ error: "Format rating tidak valid atau Discord tidak dapat dihubungi." }, 400);
  }
};