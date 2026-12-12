import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Info, Lock } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { DEMO_ADMIN_PASSWORD } from '../../data/seed';
import { isEmail, required } from '../../lib/validation';

const AdminLogin = () => {
  const { login, toast } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email) || !required(password)) { setError('Enter your admin email and password.'); return; }
    const result = login(email, password);
    if (!result.ok) { setError(result.message); return; }
    toast(result.message, 'success');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-charcoal-900 px-5 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="block font-display text-2xl tracking-brand text-ivory">ÉLAN</span>
          <span className="mt-1 block text-[8px] uppercase tracking-brand text-charcoal-400">Studio · Admin</span>
        </div>
        <div className="bg-ivory p-7">
          <h1 className="mb-1 font-display text-2xl">Dashboard sign in</h1>
          <p className="mb-6 text-sm text-charcoal-500">Administrator access only.</p>

          <div className="mb-6 flex items-start gap-2.5 border border-sand-300 bg-sand-100/60 p-4 text-xs leading-relaxed text-charcoal-600">
            <Info size={15} className="mt-0.5 shrink-0" />
            <span><strong className="font-medium">Demo credentials.</strong><br />admin@elanstudio.in<br />{DEMO_ADMIN_PASSWORD}</span>
          </div>

          <form onSubmit={submit} noValidate className="space-y-5">
            <div>
              <label htmlFor="admin-email" className="field-label">Email</label>
              <input id="admin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" autoComplete="username" />
            </div>
            <div>
              <label htmlFor="admin-password" className="field-label">Password</label>
              <input id="admin-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" autoComplete="current-password" />
            </div>
            {error && <p role="alert" className="text-xs text-blush-500">{error}</p>}
            <button type="submit" className="btn-primary w-full"><Lock size={13} /> Sign in</button>
          </form>

          <p className="mt-6 text-[11px] leading-relaxed text-charcoal-400">
            In production this screen is backed by Supabase Auth, and every admin action is additionally gated by row-level security policies on the server — never by this client-side check alone.
          </p>
          <Link to="/" className="mt-5 block text-center text-[11px] uppercase tracking-widest text-charcoal-500 hover:text-charcoal-900">← Back to storefront</Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
