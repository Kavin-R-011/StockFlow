import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Boxes, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';

export default function Login() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await login(email.trim(), password); }
    catch (err) { setError(errorMessage(err)); setBusy(false); }
  };

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-md text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-emerald-600 text-white"><Boxes /></span>
        <h1 className="mt-2 text-2xl font-semibold">StockFlow</h1>
        <p className="text-[13px] text-slate-600">Smart Inventory Management System</p>
        <form onSubmit={submit} className="card mt-6 space-y-4 p-8 text-left text-xs font-medium text-slate-600">
          <h2 className="text-lg font-semibold text-slate-900">Sign in to your account</h2>
          <label className="block">Email address
            <input required type="email" autoComplete="username" className="input mt-1 w-full" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block">Password
            <span className="relative mt-1 block">
              <input required type={show ? 'text' : 'password'} autoComplete="current-password" className="input w-full pr-10" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="absolute top-2.5 right-3" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </span>
          </label>
          {error && <p role="alert" className="text-red-700">{error}</p>}
          <button className="btn w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </div>
    </main>
  );
}
