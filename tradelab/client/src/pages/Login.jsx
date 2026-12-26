import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import ModePicker from '../components/ModePicker.jsx';

export default function Login() {
  const { login, register } = useAuth();
  const [isNew, setIsNew] = useState(false);
  const [mode, setMode] = useState('beginner');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const form = { ...Object.fromEntries(new FormData(e.currentTarget)), mode };
    try {
      await (isNew ? register(form) : login(form));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-mist p-4 text-navy">
      <form onSubmit={submit} className="w-full max-w-md space-y-4 rounded-lg bg-white p-7 shadow-sm">
        <div>
          <h1 className="text-3xl font-bold">TradeLab</h1>
          <p className="text-slate-600">{isNew ? 'Create your account' : 'Log in to your account'}</p>
        </div>
        {isNew && <label className="block text-sm font-medium">Name<input name="name" required className="field mt-1" /></label>}
        <label className="block text-sm font-medium">Email<input name="email" type="email" autoComplete="email" required className="field mt-1" /></label>
        <label className="block text-sm font-medium">Password
          <input name="password" type="password" required minLength={8} className="field mt-1"
            autoComplete={isNew ? 'new-password' : 'current-password'} />
        </label>
        <ModePicker value={mode} onChange={setMode} />
        {error && <p role="alert" className="text-sm font-medium text-loss">{error}</p>}
        <button className="btn w-full" disabled={busy}>
          {isNew ? 'Create account' : 'Log in'} as {mode === 'expert' ? 'Expert' : 'Beginner'}
        </button>
        <button type="button" onClick={() => { setIsNew(!isNew); setError(''); }} className="w-full text-sm text-teal underline">
          {isNew ? 'I already have an account' : 'I am new here'}
        </button>
      </form>
    </main>
  );
}
