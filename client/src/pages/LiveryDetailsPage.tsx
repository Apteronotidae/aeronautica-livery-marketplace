import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { apiGet, apiPost } from "../lib/api";
import { useUser } from "../context/UserContext";

export default function LiveryDetailsPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const { currentUser, refreshWallet } = useUser();
  const [liv, setLiv] = useState<any>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { apiGet<any>("/liveries/" + id).then(d => { setLiv(d); if (d.price_options?.[0]) setSel(d.price_options[0].option_id); }).catch(() => {}); }, [id]);
  async function buy() {
    if (!currentUser || !sel) return;
    setBusy(true); setMsg("");
    try {
      await apiPost("/orders", { buyer_id: currentUser.trader_id, livery_id: liv.livery_id, option_id: sel });
      refreshWallet();
      nav("/orders");
    } catch (e: any) { setMsg(e.message); } finally { setBusy(false); }
  }
  if (!liv) return <div className="font-mono text-mono-md text-muted">Loading livery spec...</div>;
  return (
    <div className="flex flex-col gap-6 max-w-[1200px] mx-auto">
      <Link to="/explore" className="font-mono text-mono-sm text-muted hover:text-accent">← BACK TO EXPLORE</Link>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-surface-container border border-border-hairline rounded overflow-hidden">
          <div className="aspect-video bg-surface-container-high flex items-center justify-center">
            {liv.images?.[0]?.image_url ? <img src={liv.images[0].image_url} alt={liv.name} className="w-full h-full object-cover" /> : <span className="font-mono text-mono-md text-muted">"NO PREVIEW"</span>}
          </div>
          <div className="p-5 flex flex-col gap-2">
            <span className="font-mono text-mono-sm text-muted">{liv.aircraft_name}</span>
            <h1 className="font-headline text-headline-md font-bold">{liv.name}</h1>
            <p className="text-body-md text-on-surface-variant">Created by <span className="font-mono text-on-surface">@{liv.creator_username}</span> · Roblox Asset ID: <span className="font-mono">{liv.roblox_asset_id || "Pending"}</span></p>
            <p className="text-body-sm text-on-surface-variant pt-2 border-t border-border-hairline whitespace-pre-line">{liv.description || "No description provided."}</p>
          </div>
        </div>
        <div className="lg:col-span-5 bg-surface-container border border-border-hairline rounded p-5 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm font-bold">License & Checkout</h2>
          <div className="flex flex-col gap-2">
            {(liv.price_options || []).map((p: any) => (
              <button key={p.option_id} type="button" onClick={() => setSel(p.option_id)} className={`p-3 rounded border text-left flex items-center justify-between font-mono text-mono-md ${sel === p.option_id ? "bg-accent-container border-accent" : "bg-surface border-border-hairline"}`}>
                <span className="uppercase">{p.currency === "robux" ? "Robux" : p.currency === "wingz_point" ? "Wingz Points" : "In-Game Cash"}</span>
                <span className="font-semibold text-accent">{p.currency === "robux" ? `R$ ${Number(p.amount).toLocaleString()}` : p.currency === "wingz_point" ? `${Number(p.amount)} WP` : `$${Number(p.amount).toFixed(2)}`}</span>
              </button>
            ))}
          </div>
          {msg && <p className="font-mono text-mono-sm text-accent">{msg}</p>}
          <button type="button" disabled={busy || !sel} onClick={buy} className="h-10 rounded bg-primary text-on-primary font-semibold hover:bg-on-surface-variant disabled:opacity-50">{busy ? "Processing..." : `Purchase as @${currentUser?.username || "pilot"}`}</button>
        </div>
      </div>
    </div>
  );
}
