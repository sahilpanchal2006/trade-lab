import { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

// Live replay prices and the user's trades. Both dashboards use this.
export function useLive() {
  const { refresh } = useAuth();
  const [prices, setPrices] = useState({});
  const [trades, setTrades] = useState([]);

  const reload = useCallback(async () => {
    setTrades(await api('/trades'));
    await refresh();
  }, [refresh]);

  useEffect(() => {
    api('/stocks').then((list) =>
      setPrices(Object.fromEntries(list.map((s) => [s.symbol, { close: s.price }]))));
    api('/trades').then(setTrades);
    const socket = io();
    socket.on('prices', setPrices);
    socket.on('trade-closed', reload);
    return () => socket.disconnect();
  }, [reload]);

  return { prices, trades, reload };
}
