import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { apiGet } from "../lib/api";

export default function ExploreLiveriesPage() {
  const [params, setParams] = useSearchParams();
  const [rows, setRows] = useState<any[]>([]);
  const [aircraft, setAircraft] = useState<any[]>([]);
  const q = params.get("q") || "";
  const ac = params.get("aircraft") || "";
  useEffect(() => { apiGet<any[]>("/aircraft").then(setAircraft).catch(() => {}); }, []);
  useEffect(() => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (ac) sp.set("aircraft_id", ac);
    apiGet<any[]>("/liveries?" + sp.toString()).then(setRows).catch(() => setRows([]));
  }, [q, ac]);
  return (
    <div className="flex flex-col gap-5 max-w-[1440px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="font-headline text-headline-lg font-bold">Explore Liveries</h1><p className="text-body-md text-muted">{rows.length} public liveries available</p></div>
        <select value={ac} onChange={e => setParams(e.target.value ? { aircraft: e.target.value } : {})} className="h-9 px-3 rounded bg-surface-container border border-border-hairline font-mono text-mono-md">
          <option value="">All Aircraft Models</option>
          {aircraft.map(a => <option key={a.aircraft_id} value={a.aircraft_id}>{a.model_name}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {rows.map(l => (
          <Link key={l.livery_id} to={`/liveries/${l.livery_id}`} className="group bg-surface-container border border-border-hairline hover:border-primary rounded overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:scale-[1.02]">
            <div>
              <div className="relative aspect-video bg-surface-container-high border-b border-border-hairline flex items-center justify-center overflow-hidden">
                {l.primary_image ? <img src={l.primary_image} alt={l.name} className="w-full h-full object-cover" /> : <span className="font-mono text-mono-sm text-muted">"NO PREVIEW"</span>}
                <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-sm bg-surface-container border border-border-hairline font-mono text-mono-sm uppercase">{l.aircraft_name}</span>
              </div>
              <div className="p-3.5 flex flex-col gap-1">
                <div className="flex items-center justify-between"><span className="font-mono text-mono-sm text-muted">@{l.creator_username}</span></div>
                <h2 className="text-title-sm font-semibold thick-bar-slide w-fit">{l.name}</h2>
              </div>
            </div>
            <div className="px-3.5 py-2.5 border-t border-border-hairline bg-surface-container-low font-mono text-mono-md">
              {(l.price_options || []).map((p: any) => p.currency === "robux" ? `R$ ${Number(p.amount).toLocaleString()}` : p.currency === "wingz_point" ? `${Number(p.amount)} WP` : `$${Number(p.amount).toFixed(2)}`).join(" · ") || "Contact Artist"}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
