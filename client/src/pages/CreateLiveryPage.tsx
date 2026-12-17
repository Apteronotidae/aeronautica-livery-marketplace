import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiGet, apiPost } from "../lib/api";
import { useUser } from "../context/UserContext";

export default function CreateLiveryPage() {
  const nav = useNavigate();
  const { currentUser } = useUser();
  const [aircraft, setAircraft] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [acId, setAcId] = useState("");
  const [assetId, setAssetId] = useState("");
  const [imgUrl, setImgUrl] = useState("");
  const [robux, setRobux] = useState("2400");
  const [wp, setWp] = useState("350");
  const [cash, setCash] = useState("12.00");
  const [desc, setDesc] = useState("");
  useEffect(() => { apiGet<any[]>("/aircraft").then(a => { setAircraft(a); if (a[0]) setAcId(String(a[0].aircraft_id)); }); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser || !name) return;
    await apiPost("/liveries", { creator_id: currentUser.trader_id, compatible_aircraft: Number(acId), name, roblox_asset_id: assetId || null, description: desc, image_url: imgUrl, robux_price: robux, wp_price: wp, cash_price: cash });
    nav("/my-liveries");
  }
  return (
    <div className="flex flex-col gap-5 max-w-[960px] mx-auto">
      <Link to="/my-liveries" className="font-mono text-mono-sm text-muted hover:text-accent">← BACK TO MY LIVERIES</Link>
      <h1 className="font-headline text-headline-lg font-bold">Create New Livery</h1>
      <form onSubmit={submit} className="bg-surface-container border border-border-hairline rounded p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1"><span className="font-mono text-mono-sm text-muted">LIVERY TITLE</span><input value={name} onChange={e=>setName(e.target.value)} required className="h-9 px-3 rounded bg-surface border border-border-hairline text-body-sm" /></label>
        <label className="flex flex-col gap-1"><span className="font-mono text-mono-sm text-muted">COMPATIBLE AIRFRAME</span><select value={acId} onChange={e=>setAcId(e.target.value)} className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm">{aircraft.map((a:any)=><option key={a.aircraft_id} value={a.aircraft_id}>{a.model_name}</option>)}</select></label>
        <label className="flex flex-col gap-1"><span className="font-mono text-mono-sm text-muted">ROBLOX DECAL ASSET ID</span><input value={assetId} onChange={e=>setAssetId(e.target.value)} className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" /></label>
        <label className="flex flex-col gap-1 md:col-span-2"><span className="font-mono text-mono-sm text-muted">PREVIEW IMAGE URL</span><input value={imgUrl} onChange={e=>setImgUrl(e.target.value)} className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" /></label>
        <label className="flex flex-col gap-1"><span className="font-mono text-mono-sm text-muted">ROBUX PRICE (R$)</span><input value={robux} onChange={e=>setRobux(e.target.value)} type="number" className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" /></label>
        <label className="flex flex-col gap-1"><span className="font-mono text-mono-sm text-muted">WINGZ POINTS (WP)</span><input value={wp} onChange={e=>setWp(e.target.value)} type="number" className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" /></label>
        <label className="flex flex-col gap-1 md:col-span-2"><span className="font-mono text-mono-sm text-muted">IN-GAME CASH</span><input value={cash} onChange={e=>setCash(e.target.value)} type="number" step="0.01" className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" /></label>
        <label className="flex flex-col gap-1 md:col-span-2"><span className="font-mono text-mono-sm text-muted">DESCRIPTION</span><textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={3} placeholder="Airline history, tail number, weathering notes..." className="p-3 rounded bg-surface border border-border-hairline text-body-sm" /></label>
        <div className="md:col-span-2 flex justify-end gap-3 pt-2"><button type="submit" className="h-9 px-4 rounded bg-primary text-on-primary text-label-lg font-semibold">Publish to Marketplace</button></div>
      </form>
    </div>
  );
}
