import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiGet } from "../lib/api";

export default function ArtistsPage() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => { apiGet<any[]>("/traders").then(d => setRows(d.filter(t => t.is_artist))).catch(() => {}); }, []);
  return (
    <div className="flex flex-col gap-5 max-w-[1440px] mx-auto">
      <h1 className="font-headline text-headline-lg font-bold">Artist Directory</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {rows.map(a => (
          <Link to={`/artists/${a.trader_id}`} key={a.trader_id} className="group bg-surface-container border border-border-hairline rounded p-5 flex flex-col gap-3 hover:border-primary block transition-transform duration-200 hover:scale-[1.02]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-title-sm font-bold thick-bar-slide w-fit">@{a.username}</span>
              {a.is_verified && <span className="px-2 py-0.5 rounded-sm bg-accent-container text-on-accent-container font-mono text-mono-sm">VERIFIED</span>}
            </div>
            <p className="text-body-sm text-on-surface-variant">{a.bio || a.specialty || "Custom aviation liveries"}</p>
            <div className="pt-3 mt-auto border-t border-border-hairline flex justify-between font-mono text-mono-sm text-muted">
              <span>{a.public_liveries || 0} liveries</span>
              <span>{a.completed_commissions || 0} commissions</span>
              <span className="text-on-surface">{a.avg_rating || "5.0"} ★</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
