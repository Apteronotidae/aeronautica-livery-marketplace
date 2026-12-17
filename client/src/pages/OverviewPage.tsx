import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "../lib/api";
import { useUser } from "../context/UserContext";
import LoadingScreen from "../components/LoadingScreen";

export default function OverviewPage() {
  const { currentUser } = useUser();
  const [tab, setTab] = useState<"robux" | "wp" | "cash">("robux");
  const [liveries, setLiveries] = useState<any[]>([]);
  const [aircraft, setAircraft] = useState<any[]>([]);
  const [traders, setTraders] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [commissions, setCommissions] = useState<any[]>([]);
  const [volume, setVolume] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiGet<any[]>("/liveries").catch(() => []),
      apiGet<any[]>("/aircraft").catch(() => []),
      apiGet<any[]>("/traders").catch(() => []),
      apiGet<any[]>("/orders").catch(() => []),
      apiGet<any[]>("/commissions").catch(() => []),
      apiGet<any[]>("/orders/volume").catch(() => []),
    ]).then(([l, a, t, o, c, v]) => { setLiveries(l); setAircraft(a); setTraders(t); setOrders(o); setCommissions(c); setVolume(v); }).finally(() => setLoading(false));
  }, []);
  const myPurchases = orders.filter(o => o.buyer_id === currentUser?.trader_id);
  const mySales = orders.filter(o => o.creator_id === currentUser?.trader_id);
  const activeComms = commissions.filter(c => ["pending", "accepted", "in_progress"].includes(c.status));
  const sumCol = (arr: any[], k: string) => arr.reduce((s, r) => s + Number(r[k] || 0), 0);
  const vals = volume.length ? volume.map(v => Number(v[tab] || 0)) : [0,0,0,0,0,0];
  const labels = volume.length ? volume.map(v => v.label) : ["JUL","AUG","SEP","OCT","NOV","DEC"];
  const maxV = Math.max(...vals, 1);
  const niceMax = Math.ceil(maxV / 3) * 3;
  const fmtTick = (n: number) => tab === "robux" ? (n >= 1000 ? `${(n/1000).toFixed(n%1000?1:0)}k` : String(n)) : tab === "wp" ? String(n) : `${n}`;
  const pts: [number, number][] = vals.map((v, i) => [60 + i * 128, Math.round(180 - (v / niceMax) * 160)]);
  const lastVal = vals[vals.length - 1] || 0;
  const peakStr = tab === "robux" ? `${labels[labels.length-1]}: R$ ${lastVal.toLocaleString()}` : tab === "wp" ? `${labels[labels.length-1]}: ${lastVal.toLocaleString()} WP` : `${labels[labels.length-1]}: ${lastVal.toFixed(2)}`;
  const c = { peak: peakStr, ticks: [fmtTick(niceMax), fmtTick(Math.round(niceMax*2/3)), fmtTick(Math.round(niceMax/3)), fmtTick(0)], pts };
  const lineD = c.pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
  const areaD = `${lineD} L 696 180 L 60 180 Z`;
  const artists = traders.filter(t => t.is_artist).slice(0, 4);
  if (loading) {
    return <LoadingScreen message="Loading marketplace overview..." />;
  }
  return (
    <div className="flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-headline text-headline-lg font-bold text-on-surface">Overview</h1>
          <p className="text-body-md text-muted">Welcome back, <span className="font-mono text-on-surface">@{currentUser?.username || "pilot"}</span></p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/commissions" className="inline-flex items-center h-9 px-3.5 rounded bg-surface-container border border-border-hairline text-label-lg font-medium hover:bg-surface-container-high">Request Commission</Link>
          <Link to="/explore" className="inline-flex items-center h-9 px-3.5 rounded bg-primary text-on-primary text-label-lg font-semibold hover:bg-on-surface-variant">Explore Liveries</Link>
        </div>
      </section>
      <section className="bg-surface-container border border-border-hairline rounded grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border-hairline">
        <div className="p-4 flex flex-col justify-between gap-2">
          <span className="text-label-sm uppercase tracking-wider text-muted">TOTAL PURCHASES</span>
          <p className="font-mono text-mono-xl tabular-nums">R$ {sumCol(myPurchases, "total_robux").toLocaleString()}</p>
          <p className="font-mono text-mono-md text-muted tabular-nums">{sumCol(myPurchases, "total_wingz_point")} WP · ${sumCol(myPurchases, "total_cash").toFixed(2)} · {myPurchases.length} orders</p>
        </div>
        <div className="p-4 flex flex-col justify-between gap-2">
          <span className="text-label-sm uppercase tracking-wider text-muted">TOTAL SALES</span>
          <p className="font-mono text-mono-xl tabular-nums">R$ {sumCol(mySales, "total_robux").toLocaleString()}</p>
          <p className="font-mono text-mono-md text-muted tabular-nums">{sumCol(mySales, "total_wingz_point")} WP · ${sumCol(mySales, "total_cash").toFixed(2)} · <span>{mySales.length} orders</span></p>
        </div>
        <div className="p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between"><span className="text-label-sm uppercase tracking-wider text-muted">ACTIVE COMMISSIONS</span><span className="px-1.5 py-0.5 rounded-sm bg-accent-container border border-accent/40 text-on-accent-container text-label-sm uppercase">IN PROGRESS</span></div>
          <p className="font-mono text-mono-xl tabular-nums">{String(activeComms.length).padStart(2, "0")}</p>
          <Link to="/commissions" className="text-label-md hover:text-accent">Open queue →</Link>
        </div>
        <div className="p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between"><span className="text-label-sm uppercase tracking-wider text-muted">CATALOG LIVERIES</span></div>
          <p className="font-mono text-mono-xl tabular-nums">{String(liveries.length).padStart(2, "0")}</p>
          <Link to="/explore" className="text-label-md text-on-accent-container hover:underline">Browse catalog →</Link>
        </div>
      </section>
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <article className="lg:col-span-8 bg-surface-container border border-border-hairline rounded flex flex-col justify-between">
          <header className="px-5 py-3.5 border-b border-border-hairline flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3"><h2 className="font-headline text-headline-sm font-bold">Trading Volume</h2><span className="font-mono text-mono-md text-on-accent-container">{c.peak}</span></div>
            <div className="inline-flex rounded bg-surface border border-border-hairline p-0.5">
              {(["robux", "wp", "cash"] as const).map(k => (
                <button key={k} type="button" onClick={() => setTab(k)} className={`px-2.5 py-1 rounded-sm font-mono text-mono-sm ${tab === k ? "bg-surface-container text-on-surface border border-border-hairline" : "text-muted"}`}>{k === "robux" ? "Robux R$" : k === "wp" ? "Wingz Point" : "Cash"}</button>
              ))}
            </div>
          </header>
          <div className="p-5">
            <svg viewBox="0 0 720 210" className="w-full h-52 overflow-visible">
              <defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#E84C22" stopOpacity="0.16" /><stop offset="100%" stopColor="#E84C22" stopOpacity="0" /></linearGradient></defs>
              <g stroke="#ECEAE4" strokeWidth="1"><line x1="52" y1="20" x2="704" y2="20" /><line x1="52" y1="73" x2="704" y2="73" /><line x1="52" y1="127" x2="704" y2="127" /><line x1="52" y1="180" x2="704" y2="180" /></g>
              <g fill="#5C626B" fontFamily="IBM Plex Mono, monospace" fontSize="11" textAnchor="end">{c.ticks.map((t, i) => <text key={t} x="44" y={24 + i * 53}>{t}</text>)}</g>
              <path d={areaD} fill="url(#areaGrad)" /><path d={lineD} fill="none" stroke="#E84C22" strokeWidth="2" />
              <g fill="#FFFFFF" stroke="#E84C22" strokeWidth="2">{c.pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 5 ? 4 : 3.5} fill={i === 5 ? "#E84C22" : "#FFFFFF"} />)}</g>
              <g fill="#5C626B" fontFamily="IBM Plex Mono, monospace" fontSize="11" textAnchor="middle">{labels.map((m, i) => <text key={m} x={60 + i * 128} y="200">{m}</text>)}</g>
            </svg>
          </div>
        </article>
        <article className="lg:col-span-4 bg-surface-container border border-border-hairline rounded flex flex-col">
          <header className="px-5 py-3.5 border-b border-border-hairline flex items-center justify-between"><h2 className="font-headline text-headline-sm font-bold">Live Activity</h2><Link to="/orders" className="font-mono text-mono-sm hover:text-accent">LOG →</Link></header>
          <ul className="flex-1 divide-y divide-border-hairline">
            {orders.slice(0, 5).map(o => (
              <li key={o.livery_order_id} className="px-5 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0"><p className="text-body-md truncate">{o.livery_name} · {o.model_name}</p><span className="font-mono text-mono-sm text-muted">@{o.buyer} → @{o.seller}</span></div>
                <span className="font-mono text-mono-sm text-success shrink-0">{Number(o.total_robux) > 0 ? `R$ ${o.total_robux}` : `${o.total_wingz_point} WP`}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between"><h2 className="font-headline text-headline-sm font-bold">Featured Liveries</h2><Link to="/explore" className="font-mono text-mono-sm hover:text-accent">VIEW ALL →</Link></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {liveries.slice(0, 4).map(l => (
            <Link key={l.livery_id} to={`/liveries/${l.livery_id}`} className="group bg-surface-container border border-border-hairline hover:border-primary rounded overflow-hidden flex flex-col justify-between">
              <div>
                <div className="relative aspect-video bg-surface-container-high border-b border-border-hairline flex items-center justify-center overflow-hidden">
                  {l.primary_image ? <img src={l.primary_image} alt={l.name} className="w-full h-full object-cover" /> : <span className="font-mono text-mono-sm text-muted">"PREVIEW"</span>}
                  <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-sm bg-surface-container border border-border-hairline font-mono text-mono-sm uppercase">{l.aircraft_name}</span>
                </div>
                <div className="p-3.5 flex flex-col gap-1">
                  <div className="flex items-center justify-between"><span className="font-mono text-mono-sm text-muted">@{l.creator_username}</span><span className="text-label-sm text-on-accent-container uppercase">{l.status}</span></div>
                  <h3 className="text-title-sm font-semibold group-hover:text-accent">{l.name}</h3>
                </div>
              </div>
              <div className="px-3.5 py-2.5 border-t border-border-hairline bg-surface-container-low font-mono text-mono-md">
                {(l.price_options || []).map((p: any) => p.currency === "robux" ? `R$ ${Number(p.amount).toLocaleString()}` : p.currency === "wingz_point" ? `${Number(p.amount)} WP` : `$${Number(p.amount).toFixed(2)}`).join(" · ") || "Contact Artist"}
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <article className="lg:col-span-5 bg-surface-container border border-border-hairline rounded flex flex-col">
          <header className="px-5 py-3 border-b border-border-hairline flex items-center justify-between"><h2 className="font-headline text-headline-sm font-bold">Popular Aircraft</h2><Link to="/aircraft" className="font-mono text-mono-sm hover:text-accent">CATALOG →</Link></header>
          <div className="p-4 flex flex-wrap gap-2">
            {aircraft.map(a => <Link key={a.aircraft_id} to={`/explore?aircraft=${a.aircraft_id}`} className="px-2.5 py-1.5 rounded bg-surface border border-border-hairline hover:border-primary font-mono text-mono-sm uppercase">{a.model_name} <span className="text-muted ml-1">{a.livery_count}</span></Link>)}
          </div>
        </article>
        <article className="lg:col-span-7 bg-surface-container border border-border-hairline rounded flex flex-col">
          <header className="px-5 py-3 border-b border-border-hairline flex items-center justify-between"><h2 className="font-headline text-headline-sm font-bold">Verified Artists</h2><Link to="/artists" className="font-mono text-mono-sm hover:text-accent">DIRECTORY →</Link></header>
          <ul className="divide-y divide-border-hairline">
            {artists.map(t => (
              <li key={t.trader_id} className="px-5 py-2.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2"><span className="font-mono text-mono-md font-medium">@{t.username}</span>{t.is_verified && <span className="material-symbols-outlined text-[14px] text-accent">verified</span>}<span className="text-body-sm text-muted">{t.specialty || "Aviation Livery Artist"}</span></div>
                <span className="font-mono text-mono-sm text-muted">{t.public_liveries || 0} liveries · {t.avg_rating || "5.0"} ★</span>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  );
}
