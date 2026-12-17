import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { apiGet } from "../lib/api";
import type { Trader } from "../types/db";
import LoginPage from "../pages/LoginPage";
import LoadingScreen from "../components/LoadingScreen";

const STORAGE_KEY = "aeronautica_trader_id";
const Ctx = createContext<any>({});

export function UserProvider({ children }: { children: ReactNode }) {
  const [traders, setTraders] = useState<Trader[]>([]);
  const [id, setId] = useState<number | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? Number(saved) : null;
  });
  const [wallet, setWallet] = useState<any>(null);
  const [bootLoading, setBootLoading] = useState(true);

  const refreshTraders = () =>
    apiGet<Trader[]>("/traders")
      .then((l) => {
        if (Array.isArray(l)) setTraders(l);
      })
      .catch(console.error)
      .finally(() => setBootLoading(false));

  const refreshWallet = () => {
    if (!id) {
      setWallet(null);
      return;
    }
    apiGet<any>("/traders/" + id + "/wallet")
      .then((r) => setWallet(r.wallet))
      .catch(() => setWallet(null));
  };

  useEffect(() => {
    refreshTraders();
  }, []);

  useEffect(() => {
    refreshWallet();
  }, [id]);

  const setCurrentUserId = (newId: number) => {
    localStorage.setItem(STORAGE_KEY, String(newId));
    setId(newId);
  };

  const login = (trader: Trader) => {
    setTraders((prev) =>
      prev.some((t) => t.trader_id === trader.trader_id) ? prev : [...prev, trader]
    );
    localStorage.setItem(STORAGE_KEY, String(trader.trader_id));
    setId(trader.trader_id);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setId(null);
    setWallet(null);
  };

  const currentUser = id ? traders.find((t) => t.trader_id === id) || null : null;

  return (
    <Ctx.Provider
      value={{ traders, currentUser, setCurrentUserId, wallet, refreshWallet, login, logout }}
    >
      {bootLoading ? (
        <LoadingScreen fullScreen message="Waking up database, please wait..." />
      ) : currentUser ? (
        children
      ) : (
        <LoginPage onSuccess={login} existingTraders={traders} />
      )}
    </Ctx.Provider>
  );
}

export const useUser = () => useContext(Ctx);
