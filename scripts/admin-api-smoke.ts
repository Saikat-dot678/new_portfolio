import dotenv from "dotenv";
dotenv.config({ path: ".env.local", quiet: true });

const base = process.argv[2] || "http://127.0.0.1:3100";

async function json(response: Response) {
  const body = await response.json() as Record<string, unknown>;
  if (!response.ok) throw new Error(String(body.error || `HTTP ${response.status}`));
  return body;
}

async function main() {
  const loginResponse = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: base },
    body: JSON.stringify({
      email: process.env.ADMIN_EMAIL || process.env.INITIAL_ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD || process.env.INITIAL_ADMIN_PASSWORD,
    }),
  });
  await json(loginResponse);
  const cookie = loginResponse.headers.get("set-cookie")?.split(";")[0];
  if (!cookie) throw new Error("Login did not issue a session cookie.");
  const headers = { "content-type": "application/json", origin: base, cookie };
  const status = await fetch(`${base}/api/admin/status`, { headers: { cookie } });
  await json(status);

  const data = { name: "Automated smoke test", path: "/images/smoke-test.png", type: "image", alt: "Temporary test reference", caption: "", relatedSlug: "", notes: "Removed automatically" };
  const created = await json(await fetch(`${base}/api/admin/content/assets`, { method: "POST", headers, body: JSON.stringify({ data, status: "draft", order: 999999 }) }));
  const mid = (created.item as { mid: string }).mid;
  const cleanup = [mid];
  try {
    await json(await fetch(`${base}/api/admin/content/assets`, { method: "PATCH", headers, body: JSON.stringify({ mid, data, status: "published", order: 999999 }) }));
    const duplicated = await json(await fetch(`${base}/api/admin/content/assets`, { method: "PATCH", headers, body: JSON.stringify({ mid, action: "duplicate" }) }));
    const duplicateMid = (duplicated.item as { mid: string }).mid;
    cleanup.push(duplicateMid);
    await json(await fetch(`${base}/api/admin/content/assets`, { method: "PATCH", headers, body: JSON.stringify({ mid: duplicateMid, action: "archive" }) }));
  } finally {
    for (const id of cleanup) await json(await fetch(`${base}/api/admin/content/assets`, { method: "DELETE", headers, body: JSON.stringify({ mid: id, confirm: "DELETE" }) }));
  }
  console.log("Authenticated admin API smoke test passed: login, active session, create, publish, duplicate, archive, and cleanup.");
}

main().catch((error) => { console.error(error instanceof Error ? error.message : "Admin smoke test failed."); process.exit(1); });
