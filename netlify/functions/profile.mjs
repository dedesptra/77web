export default async (request) => {
  const cors = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
  const json = (data, status=200) => new Response(JSON.stringify(data), { status, headers: cors });
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
  try {
    const username = new URL(request.url).searchParams.get("username") || "";
    if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return json({ error: "Username Roblox tidak valid." }, 400);
    const lookup = await fetch("https://users.roblox.com/v1/usernames/users", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ usernames: [username], excludeBannedUsers: true })
    });
    if (!lookup.ok) return json({ error: "Layanan profil Roblox sedang tidak tersedia." }, 502);
    const data = await lookup.json();
    const user = data.data?.[0];
    if (!user) return json({ found: false, profile: null });
    const [detailResp, thumbResp] = await Promise.all([
      fetch(`https://users.roblox.com/v1/users/${user.id}`),
      fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${user.id}&size=150x150&format=Png&isCircular=true`)
    ]);
    const detail = detailResp.ok ? await detailResp.json() : {};
    const thumb = thumbResp.ok ? await thumbResp.json() : {};
    return json({ found: true, profile: {
      id: user.id, name: user.name, displayName: user.displayName,
      description: detail.description || "",
      avatar: thumb.data?.[0]?.imageUrl || "",
      profileUrl: `https://www.roblox.com/users/${user.id}/profile`
    }});
  } catch {
    return json({ error: "Gagal memuat profil Roblox." }, 500);
  }
};