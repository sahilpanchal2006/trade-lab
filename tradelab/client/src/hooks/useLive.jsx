import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

// Live replay prices and the user's trades. Both dashboards use this.
const LiveContext = createContext(null);
export const useLive = () => useContext(LiveContext);

export function LiveProvider({ children }) {
  const { refresh } = useAuth();
  const [prices, setPrices] = useState({});
  const [trades, setTrades] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [status, setStatus] = useState(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState('');
  const [cycle, setCycle] = useState(0);
  const lastDate = useRef('');

  const reload = useCallback(async () => {
    try { setTrades(await api('/trades')); await refresh(); setError(''); }
    catch (err) { setError(err.message); }
  }, [refresh]);

  useEffect(() => {
    api('/stocks').then((list) =>
      setPrices((existing) => Object.keys(existing).length ? existing : Object.fromEntries(list.map((s) => [s.symbol, { close: s.price }])))).catch((err) => setError(err.message));
    reload();
    api('/replay').then(setStatus).catch((err) => setError(err.message));
    const socket = io();
    socket.on('connect', () => { setConnected(true); reload(); });
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setConnected(false));
    socket.on('prices', (next) => {
      const date = Object.values(next)[0]?.date || '';
      if (lastDate.current && date < lastDate.current) setCycle((old) => old + 1);
      lastDate.current = date; setPrices(next);
    });
    socket.on('replay-status', setStatus);
    socket.on('trade-closed', reload);
    socket.on('account-updated', reload);
    socket.on('price-alert', (alert) => setNotifications((old) => [alert, ...old].slice(0, 8)));
    return () => socket.disconnect();
  }, [reload]);

  return <LiveContext.Provider value={{ prices, trades, reload, notifications, status, connected, error, cycle,
    dismiss: (id) => setNotifications((old) => old.filter((item) => item._id !== id)) }}>{children}</LiveContext.Provider>;
}
