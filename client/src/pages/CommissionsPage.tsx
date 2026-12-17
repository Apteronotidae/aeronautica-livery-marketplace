import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../lib/api";
import { useUser } from "../context/UserContext";

export default function CommissionsPage() {
  const { currentUser, traders } = useUser();
  const [rows, setRows] = useState<any[]>([]);
  const [aircraft, setAircraft] = useState<any[]>([]);
  const [artistId, setArtistId] = useState("");
  const [acId, setAcId] = useState("");
  const [robux, setRobux] = useState("2500");
  const [desc, setDesc] = useState("");
  const load = () => { const q = currentUser ? "?trader_id=" + currentUser.trader_id : ""; apiGet<any[]>("/commissions" + q).then(d => setRows([...d].sort((a: any, b: any) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime() || b.commission_id - a.commission_id))).catch(() => {}); };
  useEffect(() => { load(); apiGet<any[]>("/aircraft").then(a => { setAircraft(a); if (a[0]) setAcId(String(a[0].aircraft_id)); }); }, [currentUser]);
  const artists = traders.filter((t: any) => t.is_artist && t.trader_id !== currentUser?.trader_id);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const targetArtist = artistId || artists[0]?.trader_id;
    if (!currentUser || !targetArtist || !desc) return;
    await apiPost("/commissions", { client_id: currentUser.trader_id, artist_id: Number(targetArtist), aircraft_id: Number(acId), description: desc, offered_price_robux: Number(robux) });
    setDesc(""); load();
  }
  return (
    <div className="flex flex-col gap-5 max-w-[1440px] mx-auto">
      <div className="flex items-center justify-between"><h1 className="font-headline text-headline-lg font-bold">Custom Commissions</h1><Link to="/commissions/new" className="h-9 px-4 rounded bg-primary text-on-primary text-label-lg font-semibold inline-flex items-center">+ New Commission</Link></div>
      <form onSubmit={submit} className="bg-surface-container border border-border-hairline rounded p-4 grid grid-cols-1 md:grid-cols-5 gap-3">
        <select value={artistId || artists[0]?.trader_id || ""} onChange={e => setArtistId(e.target.value)} className="h-9 px-2.5 rounded bg-surface border border-border-hairline font-mono text-mono-sm">
          {artists.map((a: any) => <option key={a.trader_id} value={a.trader_id}>@{a.username}</option>)}
        </select>
        <select value={acId} onChange={e => setAcId(e.target.value)} className="h-9 px-2.5 rounded bg-surface border border-border-hairline font-mono text-mono-sm">
          {aircraft.map((a: any) => <option key={a.aircraft_id} value={a.aircraft_id}>{a.model_name}</option>)}
        </select>
        <input value={robux} onChange={e => setRobux(e.target.value)} type="number" placeholder="Robux offer" className="h-9 px-2.5 rounded bg-surface border border-border-hairline font-mono text-mono-sm" />
        <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Commission brief & airline/squadron..." className="h-9 px-2.5 rounded bg-surface border border-border-hairline text-body-sm" />
        <button type="submit" className="h-9 px-3 rounded bg-primary text-on-primary text-label-lg font-semibold">Submit Request</button>
      </form>
      <div className="bg-surface-container border border-border-hairline rounded overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead><tr className="border-b border-border-hairline font-mono text-mono-sm text-muted"><th className="p-3.5">ID</th><th className="p-3.5">BRIEF</th><th className="p-3.5">AIRCRAFT</th><th className="p-3.5">CLIENT / ARTIST</th><th className="p-3.5">OFFER</th><th className="p-3.5">DATE</th><th className="p-3.5">STATUS</th><th className="p-3.5 text-right">ACTION</th></tr></thead>
          <tbody className="divide-y divide-border-hairline text-body-md">
            {rows.map((c, idx) => (
              <tr key={c.commission_id}><td className="p-3.5 font-mono"><Link to={`/commissions/${c.commission_id}`} className="text-accent hover:underline">#{idx + 1}</Link></td><td className="p-3.5">{c.description}</td><td className="p-3.5 font-mono text-mono-sm">{c.aircraft_name}</td><td className="p-3.5 font-mono text-mono-sm">@{c.client_username} → @{c.artist_username}</td><td className="p-3.5 font-mono">R$ {c.offered_price_robux}</td><td className="p-3.5 font-mono text-mono-sm text-muted">{c.created_at ? new Date(c.created_at).toLocaleDateString() : "—"}</td><td className="p-3.5"><span className="px-2 py-0.5 rounded-sm bg-accent-container text-on-accent-container font-mono text-mono-sm uppercase">{c.status}</span></td><td className="p-3.5 text-right"><Link to={`/commissions/${c.commission_id}`} className="inline-flex items-center h-8 px-3 rounded border border-border-hairline bg-surface hover:border-accent hover:text-accent font-mono text-mono-sm font-semibold transition-colors">{currentUser?.trader_id === c.artist_id ? "Manage →" : "View →"}</Link></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
