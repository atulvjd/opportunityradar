export function errorText(data) {
  const d = data?.detail ?? data?.message ?? data;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x.msg || JSON.stringify(x)).join("; ");
  return d?.message || JSON.stringify(d);
}
export async function request(path, data) {
  const r = await fetch("/ui/" + path, {
    method: data === undefined ? "GET" : "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", "X-Radar-UI": "1" },
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
  });
  const payload = await r.json();
  if (!r.ok) {
    const e = new Error(errorText(payload));
    e.status = r.status;
    throw e;
  }
  return payload;
}
export const command = (action, data = {}) => request("command", { action, data });
