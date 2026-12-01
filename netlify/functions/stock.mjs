import { getStore } from "@netlify/blobs";

const store = getStore("77-shop-stock");
const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (data, status=200) => new Response(JSON.stringify(data), { status, headers });
const DEFAULT_STOCK = { username: 10000, login: 10000, updatedAt: new Date(0).toISOString() };

async function readStock() {
  return (await store.get("current", { type: "json" })) || DEFAULT_STOCK;
}

export default async (request) => {
  try {
    if (request.method === "GET") return json(await readStock());
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

    const token = process.env.ADMIN_TOKEN || "";
    if (!token || token.length < 24 || request.headers.get("authorization") !== `Bearer ${token}`)
      return json({ error: "Token admin salah atau belum dikonfigurasi dengan aman." }, 401);

    const body = await request.json();
    const username = Number(body.username);
    const login = Number(body.login);
    if (!Number.isSafeInteger(username) || username < 0 || !Number.isSafeInteger(login) || login < 0)
      return json({ error: "Stok harus berupa angka bulat nol atau lebih." }, 400);

    const stock = { username, login, updatedAt: new Date().toISOString() };
    await store.setJSON("current", stock);
    return json({ ok: true, ...stock });
  } catch {
    return json({ error: "Gagal memproses stok. Periksa konfigurasi Netlify Blobs." }, 500);
  }
};