export async function apiGet<T>(url: string): Promise<T> {
  const r = await fetch("/api" + url);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
export async function apiPost<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch("/api" + url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || "Request failed");
  return data;
}
export async function apiPatch<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch("/api" + url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || "Request failed");
  return data;
}
