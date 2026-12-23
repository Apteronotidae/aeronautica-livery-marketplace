import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useUser } from "../context/UserContext";
import { apiGet } from "../lib/api";

type Role = "trader" | "artist" | "admin";

function getRole(user: any): Role {
  if (user?.is_admin) return "admin";
  if (user?.is_verified) return "artist";
  return "trader";
}

const NAV: { t: string; i: { to: string; ic: string; l: string; badge?: boolean; roles: Role[] }[] }[] = [
  { t: "MARKETPLACE", i: [
    { to: "/", ic: "dashboard", l: "Overview", roles: ["trader", "artist", "admin"] },
    { to: "/explore", ic: "explore", l: "Explore Liveries", roles: ["trader", "artist", "admin"] },
    { to: "/my-liveries", ic: "flight_takeoff", l: "My Liveries", roles: ["artist", "admin"] },
    { to: "/aircraft", ic: "airlines", l: "Aircraft Catalog", roles: ["trader", "artist", "admin"] },
    { to: "/artists", ic: "palette", l: "Artists", roles: ["trader", "artist", "admin"] },
  ]},
  { t: "TRADING", i: [
    { to: "/commissions", ic: "design_services", l: "Custom Commissions", roles: ["trader", "artist", "admin"] },
    { to: "/orders", ic: "receipt_long", l: "My Orders", roles: ["trader", "artist", "admin"] },
    { to: "/offers", ic: "handshake", l: "Offers & Negotiations", badge: true, roles: ["trader", "artist", "admin"] },
  ]},
  { t: "ACCOUNT", i: [
    { to: "/wallet", ic: "account_balance_wallet", l: "Wallet", roles: ["trader", "artist", "admin"] },
    { to: "/transactions", ic: "history", l: "Transaction History", roles: ["trader", "artist", "admin"] },
    { to: "/settings", ic: "person", l: "Profile", roles: ["trader", "artist", "admin"] },
    { to: "/analytics", ic: "monitoring", l: "Sales Analytics", roles: ["artist", "admin"] },
    { to: "/admin", ic: "admin_panel_settings", l: "Admin Console", roles: ["admin"] },
  ]},
];

export default function Layout() {
  const { traders, currentUser, setCurrentUserId, wallet, logout } = useUser();
  const [q, setQ] = useState("");
  const [pending, setPending] = useState(0);
  const nav = useNavigate();
  const role = getRole(currentUser);

  useEffect(() => {
    const query = currentUser ? "?trader_id=" + currentUser.trader_id : "";
    apiGet<any[]>("/offers" + query)
      .then(l => setPending(l.filter(o => o.status === "pending").length))
      .catch(() => setPending(0));
  }, [currentUser]);

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      <aside className="hidden lg:flex lg:flex-col w-[240px] bg-surface-container border-r border-border-hairline justify-between">
        <div>
          <div className="h-14 px-4 border-b border-border-hairline flex items-center gap-2.5 font-headline font-bold tracking-widest">
            <img src="https://raw.githubusercontent.com/Apteronotidae/aeronautica-livery-marketplace/refs/heads/main/AeronauticaWiki_Logo.webp" alt="Aeronautica" className="w-6 h-6 object-contain invert" />
            <span>AERONAUTICA</span>
          </div>
          <nav className="py-4 flex flex-col gap-4">
            {NAV.map(s => {
              const items = s.i.filter(item => item.roles.includes(role));
              if (!items.length) return null;
              return (
                <div key={s.t} className="flex flex-col">
                  <span className="px-4 mb-1 text-label-sm font-semibold text-muted">{s.t}</span>
                  {items.map((x) => (
                    <NavLink key={x.to} to={x.to} end={x.to === "/"} className={({ isActive }) => "h-9 px-4 flex items-center justify-between border-l-2 " + (isActive ? "bg-nav-active border-accent font-semibold text-on-surface" : "border-transparent text-on-surface-variant hover:text-on-surface")}>
                      {({ isActive }) => (
                        <>
                          <span className="flex items-center gap-2.5">
                            <span className={"material-symbols-outlined text-[17px] " + (isActive ? "text-accent" : "")}>{x.ic}</span>
                            <span className="text-label-lg">{x.l}</span>
                          </span>
                          {x.badge && pending > 0 && <span className="px-1.5 py-0.5 rounded bg-on-surface text-surface font-mono text-[11px] font-bold">{pending}</span>}
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              );
            })}
          </nav>
        </div>
        <div className="p-3 border-t border-border-hairline flex flex-col gap-2">
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">Role</span>
            <span className="font-mono text-[10px] uppercase font-bold text-accent">{role}</span>
          </div>
          <select value={currentUser?.trader_id || ""} onChange={e => { setCurrentUserId(Number(e.target.value)); nav("/"); }} className="w-full h-8 px-2 rounded bg-surface border border-border-hairline font-mono text-mono-md">
            {traders.map((t: any) => <option key={t.trader_id} value={t.trader_id}>@{t.username}</option>)}
          </select>
          <button type="button" onClick={logout} className="w-full h-8 px-2 rounded border border-border-hairline bg-surface hover:border-accent hover:text-accent font-mono text-mono-sm text-muted flex items-center justify-center gap-1.5 transition-colors">
            <span className="material-symbols-outlined text-[15px]">logout</span>
            <span>Log out</span>
          </button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="h-14 bg-surface-container border-b border-border-hairline px-6 flex items-center justify-between">
          <form onSubmit={e => { e.preventDefault(); nav("/explore?q=" + encodeURIComponent(q)); }}>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search liveries..." className="h-8 px-3 rounded bg-surface border border-border-hairline text-body-md" />
          </form>
          <div className="flex items-center h-8 rounded bg-surface border border-border-hairline divide-x divide-border-hairline font-mono text-mono-md">
            <span className="px-3">R$ {wallet?.robux_balance ?? 0}</span>
            <span className="px-3">{wallet?.wingz_point ?? 0} WP</span>
            <span className="px-3 text-success">$ {wallet?.cash ?? "0.00"}</span>
          </div>
        </header>
        <main className="flex-1 p-6"><Outlet /></main>
      </div>
    </div>
  );
}
