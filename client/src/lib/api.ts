type Listener = (count: number) => void;
let inFlight = 0;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((fn) => fn(inFlight));
}

export function subscribeLoading(fn: Listener) {
  listeners.add(fn);
  fn(inFlight);
  return () => {
    listeners.delete(fn);
  };
}

async function tracked<T>(promise: Promise<T>): Promise<T> {
  inFlight++;
  notify();
  try {
    return await promise;
  } finally {
    inFlight = Math.max(0, inFlight - 1);
    notify();
  }
}

export async function apiGet<T>(url: string): Promise<T> {
  return tracked(
    fetch("/api" + url).then(async (r) => {
      if (!r.ok) throw new Error(await r.text());
      return r.json();
    })
  );
}

export async function apiPost<T>(url: string, body: unknown): Promise<T> {
  return tracked(
    fetch("/api" + url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(async (r) => {
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Request failed");
      return data;
    })
  );
}

export async function apiPatch<T>(url: string, body: unknown): Promise<T> {
  return tracked(
    fetch("/api" + url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(async (r) => {
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Request failed");
      return data;
    })
  );
}
