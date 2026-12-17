import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiGet, apiPost } from "../lib/api";
import { useUser } from "../context/UserContext";
export default function RequestCommissionPage() {
  const { currentUser } = useUser();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const [artists, setArtists] = useState<any[]>([]);
  const [aircraft, setAircraft] = useState<any[]>([]);
  const [artistId, setArtistId] = useState(sp.get("artist") || "");
  const [acId, setAcId] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("3500");
  useEffect(() => {
    apiGet<any[]>("/traders").then(t => { setArtists(t); if (!artistId && t[0]) setArtistId(String(t[0].trader_id)); });
    apiGet<any[]>("/aircraft").then(a => { setAircraft(a); if (a[0]) setAcId(String(a[0].aircraft_id)); });
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) return;
    const c = await apiPost<any>("/commissions", { client_id: currentUser.trader_id, artist_id: Number(artistId), aircraft_id: Number(acId), description: desc, offered_price_robux: Number(price) });
    nav("/commissions/" + c.commission_id);
  }
  return (
    <div className="flex flex-col gap-5 max-w-[820px] mx-auto">
      <h1 className="font-headline text-headline-lg font-bold">Request Custom Commission</h1>
      <form onSubmit={submit} className="bg-surface-container border border-border-hairline rounded p-5 flex flex-col gap-4">
        <select value={artistId} onChange={e => setArtistId(e.target.value)} className="h-9 px-2.5 rounded bg-surface border border-border-hairline text-body-sm">
          {artists.map(a => <option key={a.trader_id} value={a.trader_id}>@{a.username}</option>)}
        </select>
        <select value={acId} onChange={e => setAcId(e.target.value)} className="h-9 px-2.5 rounded bg-surface border border-border-hairline text-body-sm">
          {aircraft.map(a => <option key={a.aircraft_id} value={a.aircraft_id}>{a.model_name}</option>)}
        </select>
        <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={4} placeholder="Reference fleet details & decals..." required className="p-3 rounded bg-surface border border-border-hairline text-body-sm" />
        <input value={price} onChange={e => setPrice(e.target.value)} type="number" min="1" required className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" />
        <button type="submit" className="h-9 px-4 rounded bg-primary text-on-primary font-semibold self-end">Submit Request</button>
      </form>
    </div>
  );
}
