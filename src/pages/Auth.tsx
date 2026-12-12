import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Info } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { useSeo } from '../hooks/useSeo';
import { img } from '../lib/format';
import { IMG } from '../data/images';
import { DEMO_ADMIN_PASSWORD, DEMO_PASSWORD } from '../data/seed';
import { isEmail, isIndianPhone, isStrongEnough, required } from '../lib/validation';

type Mode = 'login' | 'register' | 'forgot' | 'reset';

const COPY: Record<Mode, { eyebrow: string; title: string; sub: string }> = {
  login: { eyebrow: 'Welcome back', title: 'Sign in', sub: 'Access your orders, saved addresses and wishlist.' },
  register: { eyebrow: 'Join the studio', title: 'Create account', sub: 'Faster checkout, order tracking and early access to drops.' },
  forgot: { eyebrow: 'Account recovery', title: 'Forgot password', sub: 'We will generate a reset code for your account.' },
  reset: { eyebrow: 'Account recovery', title: 'Reset password', sub: 'Enter the code you were given and choose a new password.' },
};

const Auth = ({ mode }: { mode: Mode }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { login, register, requestPasswordReset, resetPassword, currentUser, toast } = useStore();
  const copy = COPY[mode];
  useSeo({ title: copy.title, description: copy.sub, noIndex: true });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [optIn, setOptIn] = useState(true);
  const [token, setToken] = useState(params.get('token') ?? '');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [issuedToken, setIssuedToken] = useState('');

  if (currentUser && (mode === 'login' || mode === 'register')) {
    return <Navigate to={currentUser.role === 'admin' ? '/admin' : '/account'} replace />;
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};

    if (mode === 'login') {
      if (!isEmail(email)) next.email = 'Enter a valid email address.';
      if (!required(password)) next.password = 'Enter your password.';
      setErrors(next);
      if (Object.keys(next).length) return;
      const result = login(email, password);
      toast(result.message, result.ok ? 'success' : 'error');
      if (!result.ok) { setErrors({ password: result.message }); return; }
      navigate(email.trim().toLowerCase() === 'admin@elanstudio.in' ? '/admin' : '/account');
      return;
    }

    if (mode === 'register') {
      if (!required(name)) next.name = 'Enter your full name.';
      if (!isEmail(email)) next.email = 'Enter a valid email address.';
      if (!isIndianPhone(phone)) next.phone = 'Enter a valid 10-digit Indian mobile number.';
      if (!isStrongEnough(password)) next.password = 'Use at least 8 characters.';
      setErrors(next);
      if (Object.keys(next).length) return;
      const result = register(name, email, password, phone, optIn);
      toast(result.message, result.ok ? 'success' : 'error');
      if (!result.ok) { setErrors({ email: result.message }); return; }
      navigate('/account');
      return;
    }

    if (mode === 'forgot') {
      if (!isEmail(email)) { setErrors({ email: 'Enter a valid email address.' }); return; }
      const result = requestPasswordReset(email);
      if (!result.ok) { setErrors({ email: result.message }); return; }
      setErrors({});
      setIssuedToken(result.token ?? '');
      toast('Reset code generated below (demo mode).', 'info');
      return;
    }

    if (!required(token)) next.token = 'Enter the reset code.';
    if (!isStrongEnough(password)) next.password = 'Use at least 8 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;
    const result = resetPassword(token, password);
    toast(result.message, result.ok ? 'success' : 'error');
    if (!result.ok) { setErrors({ token: result.message }); return; }
    navigate('/login');
  };

  const Err = ({ k }: { k: string }) => errors[k] ? <p id={`${k}-error`} role="alert" className="mt-1.5 text-xs text-blush-500">{errors[k]}</p> : null;
  const cls = (k: string) => `field ${errors[k] ? 'border-blush-400' : ''}`;

  return (
    <div className="grid lg:min-h-[78vh] lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <img src={img(IMG.editorialRedLips, 1000, 1300, 80)} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-charcoal-900/20" />
        <div className="absolute bottom-10 left-10 right-10 text-ivory">
          <p className="font-display text-3xl leading-snug">“The fit is consistent across every drop, which is the thing nobody else gets right.”</p>
          <p className="mt-4 text-[11px] uppercase tracking-widest text-ivory/70">Sanya M. — client since 2024</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-14 sm:px-10 lg:px-16">
        <div className="w-full max-w-sm">
          <p className="eyebrow mb-3">{copy.eyebrow}</p>
          <h1 className="text-4xl">{copy.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-500">{copy.sub}</p>

          {mode === 'login' && (
            <div className="mt-7 flex items-start gap-2.5 border border-sand-300 bg-sand-100/60 p-4 text-xs leading-relaxed text-charcoal-600">
              <Info size={15} className="mt-0.5 shrink-0" />
              <span>
                <strong className="font-medium">Demo accounts.</strong><br />
                Customer: priya@example.com / {DEMO_PASSWORD}<br />
                Admin: admin@elanstudio.in / {DEMO_ADMIN_PASSWORD}
              </span>
            </div>
          )}

          <form onSubmit={submit} noValidate className="mt-7 space-y-5">
            {mode === 'register' && (
              <div>
                <label htmlFor="name" className="field-label">Full name</label>
                <input id="name" value={name} onChange={(e) => setName(e.target.value)} className={cls('name')} autoComplete="name" />
                <Err k="name" />
              </div>
            )}

            {mode !== 'reset' && (
              <div>
                <label htmlFor="email" className="field-label">Email address</label>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={cls('email')} autoComplete="email" />
                <Err k="email" />
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label htmlFor="phone" className="field-label">Mobile number</label>
                <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={cls('phone')} placeholder="98765 43210" autoComplete="tel" />
                <Err k="phone" />
              </div>
            )}

            {mode === 'reset' && (
              <div>
                <label htmlFor="token" className="field-label">Reset code</label>
                <input id="token" value={token} onChange={(e) => setToken(e.target.value.toUpperCase())} className={cls('token')} />
                <Err k="token" />
              </div>
            )}

            {mode !== 'forgot' && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="password" className="field-label mb-0">{mode === 'reset' ? 'New password' : 'Password'}</label>
                  {mode === 'login' && <Link to="/forgot-password" className="text-[11px] uppercase tracking-widest text-charcoal-400 underline underline-offset-4 hover:text-charcoal-900">Forgot?</Link>}
                </div>
                <div className="relative">
                  <input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                    className={`${cls('password')} pr-12`} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
                  <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-charcoal-800">
                    {showPassword ? <EyeOff size={16} strokeWidth={1.4} /> : <Eye size={16} strokeWidth={1.4} />}
                  </button>
                </div>
                <Err k="password" />
              </div>
            )}

            {mode === 'register' && (
              <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-charcoal-500">
                <input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} className="mt-0.5 h-4 w-4 accent-charcoal-800" />
                Email me new collections and private sale invitations.
              </label>
            )}

            {issuedToken && (
              <div className="border border-olive-500/30 bg-olive-500/5 p-4 text-xs leading-relaxed text-charcoal-700">
                Demo mode: no email is sent. Your reset code is <strong className="font-medium tracking-widest">{issuedToken}</strong>.
                <Link to={`/reset-password?token=${issuedToken}`} className="mt-2 block underline underline-offset-4">Continue to reset your password →</Link>
              </div>
            )}

            <button type="submit" className="btn-primary w-full">
              {mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : mode === 'forgot' ? 'Generate reset code' : 'Reset password'}
            </button>
          </form>

          <p className="mt-7 text-sm text-charcoal-500">
            {mode === 'login' && <>New here? <Link to="/register" className="text-charcoal-900 underline underline-offset-4">Create an account</Link></>}
            {mode === 'register' && <>Already have an account? <Link to="/login" className="text-charcoal-900 underline underline-offset-4">Sign in</Link></>}
            {(mode === 'forgot' || mode === 'reset') && <><Link to="/login" className="text-charcoal-900 underline underline-offset-4">Back to sign in</Link></>}
          </p>
          <p className="mt-5 text-[11px] leading-relaxed text-charcoal-400">
            Demo authentication stores accounts in this browser only. Production uses Supabase Auth with row-level security.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
