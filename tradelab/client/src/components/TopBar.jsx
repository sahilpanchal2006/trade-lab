import { useAuth } from '../context/AuthContext.jsx';
import { rupees } from '../api.js';

export default function TopBar() {
  const { user, setMode, logout } = useAuth();

  function change(mode) {
    if (mode === user.mode) return;
    const early = mode === 'expert' && user.practiceTrades < 10;
    if (early && !window.confirm(`You have finished ${user.practiceTrades} of 10 practice trades. Open Expert Mode now?`)) return;
    setMode(mode);
  }

  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-2 bg-navy px-6 py-3 text-white">
      <b className="text-xl">TradeLab</b>
      <div role="group" aria-label="Mode" className="flex overflow-hidden rounded border border-white/40 text-sm">
        {['beginner', 'expert'].map((m) => (
          <button key={m} onClick={() => change(m)} aria-pressed={user.mode === m}
            className={`px-3 py-1 capitalize ${user.mode === m ? 'bg-white font-semibold text-navy' : ''}`}>{m}</button>
        ))}
      </div>
      <span className="ml-auto text-sm">Virtual cash <b>{rupees(user.virtualCash)}</b></span>
      <span className="text-sm">{user.name}</span>
      <button onClick={logout} className="text-sm underline">Log out</button>
    </header>
  );
}
