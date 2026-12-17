import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { apiGet } from "../lib/api";

export default function AircraftDetailsPage() {
  const { id } = useParams();
  const [ac, setAc] = useState<any>(null);
  useEffect(() => { apiGet<any>("/aircraft/" + id).then(setAc).catch(() => {}); }, [id]);
  if (!ac) return <div className="font-mono text-mono-md text-muted">Loading airframe telemetry...</div>;
  return (
    <div className="flex flex-col gap-6 max-w-[1440px] mx-auto">
      <Link to="/aircraft" className="font-mono text-mono-sm text-muted hover:text-accent">← BACK TO AIRCRAFT CATALOG</Link>
      <div className="bg-surface-container border border-border-hairline rounded p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 aspect-video bg-surface-container-high rounded border border-border-hairline flex items-center justify-center overflow-hidden">
          {ac.image_url ? <img src={ac.image_url} alt={ac.model_name} className="w-full h-full object-cover" /> : <span className="font-mono text-mono-md text-muted">{ac.icao_code || ac.model_name}</span>}
        </div>
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-mono-sm text-accent uppercase"><span>{ac.category}</span><span>·</span><span>ICAO: {ac.icao_code || "N/A"}</span></div>
            <h1 className="font-headline text-headline-lg font-bold mt-1">{ac.model_name}</h1>
            <p className="text-body-md text-on-surface-variant mt-2">{ac.description || ac.role_summary || "Standard Aeronautica airframe specification."}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border-hairline font-mono">
            <div className="bg-surface p-3 rounded border border-border-hairline"><div className="text-mono-sm text-muted">TEMPLATE SPEC</div><div className="text-mono-md font-semibold mt-0.5">{ac.template_spec || "4K UV-MAP"}</div></div>
            <div className="bg-surface p-3 rounded border border-border-hairline"><div className="text-mono-sm text-muted">COMPATIBLE LIVERIES</div><div className="text-mono-md font-semibold mt-0.5">{ac.liveries?.length || 0}</div></div>
            <div className="bg-surface p-3 rounded border border-border-hairline"><div className="text-mono-sm text-muted">AIRFRAME ID</div><div className="text-mono-md font-semibold mt-0.5">#{ac.aircraft_id}</div></div>
          </div>
        </div>
      </div>
      <div>
        <h2 className="font-headline text-headline-sm font-bold mb-3">Compatible Public Liveries ({ac.liveries?.length || 0})</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(ac.liveries || []).map((l: any) => (
            <Link key={l.livery_id} to={`/liveries/${l.livery_id}`} className="bg-surface-container border border-border-hairline hover:border-primary rounded p-4 flex flex-col gap-1.5">
              
              <h3 className="text-title-sm font-semibold">{l.name}</h3>
              <span className="font-mono text-mono-sm text-on-surface-variant">by @{l.creator_username}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
