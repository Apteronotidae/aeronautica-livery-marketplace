import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../lib/api";
import { useUser } from "../context/UserContext";

export default function OffersPage() {
  const { currentUser } = useUser();
  const [offers, setOffers] = useState<any[]>([]);
  const [liveries, setLiveries] = useState<any[]>([]);
  const [livId, setLivId] = useState("");
  const [robux, setRobux] = useState("2000");
  const [wp, setWp] = useState("300");

  const load = () =>
    apiGet<any[]>("/offers" + (currentUser ? "?trader_id=" + currentUser.trader_id : ""))
      .then(setOffers)
      .catch(() => {});

  useEffect(() => {
    load();
    apiGet<any[]>("/liveries")
      .then((l) => {
        setLiveries(l);
        if (l[0]) setLivId(String(l[0].livery_id));
      })
      .catch(() => {});
  }, [currentUser]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser || !livId) return;
    await apiPost("/offers", {
      livery_id: Number(livId),
      buyer_id: currentUser.trader_id,
      proposed_by: "buyer",
      robux_amount: Number(robux),
      wingz_point_amount: Number(wp),
    });
    load();
  }

  async function setStatus(id: number, status: string) {
    await fetch("/api/offers/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, actor_id: currentUser?.trader_id }),
    });
    load();
  }

  const selectedLivery = liveries.find((l) => String(l.livery_id) === livId);
  const formatPrice = (l: any) => {
    const opts = Array.isArray(l?.price_options) ? l.price_options : [];
    const r = opts.find((p: any) => p.currency === "robux");
    const w = opts.find((p: any) => p.currency === "wingz_point");
    const c = opts.find((p: any) => p.currency === "cash");
    const parts: string[] = [];
    if (r) parts.push(`R$ ${Number(r.amount)}`);
    if (w) parts.push(`${Number(w.amount)} WP`);
    if (c) parts.push(`${Number(c.amount)}`);
    return parts.length ? parts.join(" · ") : "No price listed";
  };

  return (
    <div className="flex flex-col gap-5 max-w-[1440px] mx-auto">
      <h1 className="font-headline text-headline-lg font-bold">Offers & Negotiations</h1>

      <form onSubmit={submit} className="bg-surface-container border border-border-hairline rounded p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-mono-sm text-muted uppercase">Select a Livery</span>
          {selectedLivery && (
            <span className="font-mono text-mono-sm text-accent">
              Selected: {selectedLivery.name} · by @{selectedLivery.creator_username} ({formatPrice(selectedLivery)})
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 max-h-64 overflow-y-auto pr-1">
          {liveries.map((l: any) => {
            const active = String(l.livery_id) === livId;
            const img = l.primary_image || l.image_url || l.primary_image_url || l.thumbnail_url || "";
            return (
              <button
                key={l.livery_id}
                type="button"
                onClick={() => setLivId(String(l.livery_id))}
                className={`text-left rounded border overflow-hidden transition-all bg-surface ${
                  active
                    ? "border-primary ring-2 ring-primary/40"
                    : "border-border-hairline hover:border-muted"
                }`}
              >
                <div className="aspect-video w-full bg-surface-container flex items-center justify-center overflow-hidden">
                  {img ? (
                    <img src={img} alt={l.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-mono text-mono-sm text-muted">NO IMG</span>
                  )}
                </div>
                <div className="p-2 flex flex-col gap-0.5">
                  <div className="text-body-sm font-semibold truncate">{l.name}</div>
                  <div className="font-mono text-[11px] text-muted truncate">
                    {l.aircraft_name || l.model_name || ""} · @{l.creator_username}
                  </div>
                  <div className="font-mono text-[11px] text-accent truncate">
                    {formatPrice(l)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-border-hairline">
          <input
            value={robux}
            onChange={(e) => setRobux(e.target.value)}
            type="number"
            placeholder="Robux"
            className="h-9 px-2.5 rounded bg-surface border border-border-hairline font-mono text-mono-sm"
          />
          <input
            value={wp}
            onChange={(e) => setWp(e.target.value)}
            type="number"
            placeholder="WP"
            className="h-9 px-2.5 rounded bg-surface border border-border-hairline font-mono text-mono-sm"
          />
          <button
            type="submit"
            disabled={!selectedLivery}
            className="h-9 px-3 rounded bg-primary text-on-primary text-label-lg font-semibold disabled:opacity-50"
          >
            Propose Bid
          </button>
        </div>
      </form>

      <div className="bg-surface-container border border-border-hairline rounded overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border-hairline font-mono text-mono-sm text-muted">
              <th className="p-3.5">ID</th>
              <th className="p-3.5">LIVERY</th>
              <th className="p-3.5">PARTIES</th>
              <th className="p-3.5">TERMS</th>
              <th className="p-3.5">STATUS</th>
              <th className="p-3.5">ACTION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-hairline text-body-md">
            {offers.map((o) => (
              <tr key={o.offer_id}>
                <td className="p-3.5 font-mono">#{o.offer_id}</td>
                <td className="p-3.5 font-semibold">{o.livery_name}</td>
                <td className="p-3.5 font-mono text-mono-sm">
                  @{o.buyer_username} → @{o.creator_username}
                </td>
                <td className="p-3.5 font-mono text-mono-sm">
                  R$ {o.robux_amount} · {o.wingz_point_amount} WP
                </td>
                <td className="p-3.5 font-mono uppercase text-accent">{o.status}</td>
                <td className="p-3.5 font-mono text-mono-sm flex gap-2">
                  {o.status === "pending" && (
                    (o.proposed_by === "creator"
                      ? currentUser?.trader_id === o.buyer_id
                      : currentUser?.trader_id === o.creator_id) ? (
                      <>
                        <button onClick={() => setStatus(o.offer_id, "accepted")} className="text-accent hover:underline">
                          ACCEPT
                        </button>
                        <button onClick={() => setStatus(o.offer_id, "rejected")} className="text-muted hover:underline">
                          REJECT
                        </button>
                      </>
                    ) : (
                      <span className="text-muted">WAITING</span>
                    )
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
