import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet, apiPost } from "../lib/api";
import { useUser } from "../context/UserContext";
export default function MyLiveriesPage() {
  const { currentUser } = useUser();
  const [rows, setRows] = useState<any[]>([]);
  const [aircraft, setAircraft] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [acId, setAcId] = useState("");
  const [imgUrl, setImgUrl] = useState("");
  const [assetId, setAssetId] = useState("");
  const [robux, setRobux] = useState("2800");
  const [wp, setWp] = useState("420");
  const [cash, setCash] = useState("15.00");
  const [desc, setDesc] = useState("");
  const load = () => {
    if (!currentUser) return;
    apiGet<any[]>(`/liveries?status=all&creator_id=${currentUser.trader_id}`).then(setRows).catch(() => {});
  };
  useEffect(() => { load(); apiGet<any[]>("/aircraft").then(a => { setAircraft(a); if (a[0]) setAcId(String(a[0].aircraft_id)); }); }, [currentUser]);
  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser || !name) return;
    await apiPost("/liveries", { creator_id: currentUser.trader_id, compatible_aircraft: Number(acId), name, roblox_asset_id: assetId.trim() ? Number(assetId.trim()) : null, image_url: imgUrl, description: desc, robux_price: robux, wp_price: wp, cash_price: cash });
    setName(""); setImgUrl(""); setAssetId(""); setDesc(""); load();
  }
  return (
    <div className="flex flex-col gap-5 max-w-[1440px] mx-auto">
      <div><h1 className="font-headline text-headline-lg font-bold">My Liveries Studio</h1><p className="text-body-md text-muted">Publish and manage liveries as @{currentUser?.username}</p></div>
      <form onSubmit={create} className="bg-surface-container border border-border-hairline rounded p-4 grid grid-cols-1 md:grid-cols-3 gap-3.5 items-end">
        <label className="flex flex-col gap-1 font-mono text-mono-sm text-muted">LIVERY NAME
          <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Garuda Retro 747" className="h-9 px-2.5 rounded bg-surface border border-border-hairline text-on-surface text-body-sm" required />
        </label>
        <label className="flex flex-col gap-1 font-mono text-mono-sm text-muted">AIRFRAME
          <select value={acId} onChange={e => setAcId(e.target.value)} className="h-9 px-2.5 rounded bg-surface border border-border-hairline text-on-surface font-mono text-mono-sm">
            {aircraft.map((a: any) => <option key={a.aircraft_id} value={a.aircraft_id}>{a.model_name}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 font-mono text-mono-sm text-muted">PREVIEW IMAGE URL
          <input value={imgUrl} onChange={e => setImgUrl(e.target.value)} placeholder="https://i.ibb.co/... (optional)" className="h-9 px-2.5 rounded bg-surface border border-border-hairline text-on-surface font-mono text-mono-sm" />
        </label>
        <label className="flex flex-col gap-1 font-mono text-mono-sm text-muted">ROBLOX ASSET ID
          <input value={assetId} onChange={e => setAssetId(e.target.value)} placeholder="e.g. 90876828 (optional)" className="h-9 px-2.5 rounded bg-surface border border-border-hairline text-on-surface font-mono text-mono-sm" />
        </label>
        <label className="flex flex-col gap-1 font-mono text-mono-sm text-muted">ROBLOX ASSET ID
          <input value={assetId} onChange={e => setAssetId(e.target.value)} placeholder="e.g. 90876828 (optional)" className="h-9 px-2.5 rounded bg-surface border border-border-hairline text-on-surface font-mono text-mono-sm" />
        </label>
        <label className="flex flex-col gap-1 font-mono text-mono-sm text-muted">ROBUX PRICE (R$)
          <input value={robux} onChange={e => setRobux(e.target.value)} type="number" min="0" className="h-9 px-2.5 rounded bg-surface border border-border-hairline text-on-surface font-mono text-mono-sm" />
        </label>
        <label className="flex flex-col gap-1 font-mono text-mono-sm text-muted">WINGZ POINTS (WP)
          <input value={wp} onChange={e => setWp(e.target.value)} type="number" min="0" className="h-9 px-2.5 rounded bg-surface border border-border-hairline text-on-surface font-mono text-mono-sm" />
        </label>
        <label className="flex flex-col gap-1 font-mono text-mono-sm text-muted">IN-GAME CASH
          <input value={cash} onChange={e => setCash(e.target.value)} type="number" step="0.01" min="0" className="h-9 px-2.5 rounded bg-surface border border-border-hairline text-on-surface font-mono text-mono-sm" />
        </label>
        <label className="flex flex-col gap-1 md:col-span-2 font-mono text-mono-sm text-muted">DESCRIPTION
          <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={3} placeholder="Short description, tail number, weathering notes..." className="p-2.5 rounded bg-surface border border-border-hairline text-on-surface text-body-sm resize-y" />
        </label>
        <button type="submit" className="h-9 px-3 rounded bg-primary text-on-primary text-label-lg font-semibold">Publish Livery</button>
      </form>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {rows.map(l => (
          <Link key={l.livery_id} to={`/liveries/${l.livery_id}`} className="bg-surface-container border border-border-hairline hover:border-primary rounded overflow-hidden flex flex-col justify-between">
            <div>
              <div className="aspect-video bg-surface-container-high border-b border-border-hairline flex items-center justify-center overflow-hidden">
                {l.primary_image ? <img src={l.primary_image} alt={l.name} className="w-full h-full object-cover" /> : <span className="font-mono text-mono-sm text-muted">"NO PREVIEW"</span>}
              </div>
              <div className="p-3.5"><span className="font-mono text-mono-sm text-muted">{l.aircraft_name}</span><h2 className="text-title-sm font-semibold">{l.name}</h2></div>
            </div>
            <div className="px-3.5 py-2 border-t border-border-hairline bg-surface-container-low font-mono text-mono-sm uppercase flex items-center justify-between"><span>{l.status}</span><Link to={`/liveries/${l.livery_id}/edit`} onClick={e=>e.stopPropagation()} className="text-accent hover:underline">EDIT</Link></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
