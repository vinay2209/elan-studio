import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ArrowRight } from 'lucide-react';
import { SocialIcon } from '../ui/SocialIcon';
import { useStore } from '../../store/StoreContext';
import { isEmail } from '../../lib/validation';

const columns = [
  {
    title: 'Shop', links: [
      { label: 'New Arrivals', to: '/shop?sort=newest' },
      { label: 'Dresses', to: '/shop/dresses' },
      { label: 'Co-ord Sets', to: '/shop/co-ord-sets' },
      { label: 'Ethnic Wear', to: '/shop/ethnic-wear' },
      { label: 'Accessories', to: '/shop/accessories' },
      { label: 'Sale', to: '/shop?filter=sale' },
    ],
  },
  {
    title: 'Client Care', links: [
      { label: 'Contact Us', to: '/contact' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Shipping Policy', to: '/shipping-policy' },
      { label: 'Returns & Refunds', to: '/returns-policy' },
      { label: 'Track Your Order', to: '/account/orders' },
      { label: 'Size Guide', to: '/faq#sizing' },
    ],
  },
  {
    title: 'The House', links: [
      { label: 'Our Story', to: '/about' },
      { label: 'Collections', to: '/collections' },
      { label: 'Privacy Policy', to: '/privacy-policy' },
      { label: 'Terms & Conditions', to: '/terms' },
      { label: 'Admin Dashboard', to: '/admin' },
    ],
  },
];

export const Footer = () => {
  const { subscribe, toast } = useStore();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) { setError('Please enter a valid email address.'); return; }
    setError('');
    const result = subscribe(email);
    toast(result.message, result.ok ? 'success' : 'info');
    if (result.ok) setEmail('');
  };

  return (
    <footer className="mt-24 border-t border-sand-200 bg-ivory-200">
      <section className="border-b border-sand-200">
        <div className="container-wide grid gap-10 py-16 lg:grid-cols-[1fr_1fr] lg:items-center lg:py-20">
          <div>
            <p className="eyebrow mb-3">The ÉLAN Letter</p>
            <h2 className="text-3xl sm:text-[2.5rem] sm:leading-[1.1]">Fifteen percent off, <em className="font-light italic">and first access.</em></h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-charcoal-500">
              Collection previews, atelier notes and private sale invitations. One considered email a fortnight — never more.
            </p>
          </div>
          <form onSubmit={onSubmit} noValidate className="w-full">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex-1">
                <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                <input id="newsletter-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com" autoComplete="email"
                  className="field h-full border-charcoal-300 bg-transparent" aria-invalid={!!error} aria-describedby={error ? 'newsletter-error' : undefined} />
              </div>
              <button type="submit" className="btn-primary shrink-0">Subscribe <ArrowRight size={14} /></button>
            </div>
            {error && <p id="newsletter-error" role="alert" className="mt-2 text-xs text-blush-500">{error}</p>}
            <p className="mt-3 text-[11px] leading-relaxed text-charcoal-400">
              By subscribing you agree to our <Link to="/privacy-policy" className="underline underline-offset-2">Privacy Policy</Link>. Unsubscribe anytime.
            </p>
          </form>
        </div>
      </section>

      <div className="container-wide grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Link to="/" className="inline-block">
            <span className="block font-display text-2xl tracking-brand text-charcoal-900">ÉLAN</span>
            <span className="mt-1 block text-[8px] uppercase tracking-brand text-charcoal-400">Studio</span>
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-charcoal-500">
            Premium contemporary womenswear, designed in Mumbai and made in small runs across India.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-charcoal-500">
            <li className="flex items-start gap-3"><MapPin size={15} strokeWidth={1.4} className="mt-0.5 shrink-0 text-charcoal-400" />14 Kala Ghoda Lane, Fort, Mumbai 400001</li>
            <li className="flex items-center gap-3"><Phone size={15} strokeWidth={1.4} className="shrink-0 text-charcoal-400" /><a href="tel:+919820011234" className="hover:text-charcoal-900">+91 98200 11234</a></li>
            <li className="flex items-center gap-3"><Mail size={15} strokeWidth={1.4} className="shrink-0 text-charcoal-400" /><a href="mailto:care@elanstudio.in" className="hover:text-charcoal-900">care@elanstudio.in</a></li>
          </ul>
          <div className="mt-6 flex gap-3">
            {(['instagram', 'facebook', 'pinterest'] as const).map((brand) => (
              <a key={brand} href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label={brand}
                className="flex h-10 w-10 items-center justify-center border border-sand-200 text-charcoal-600 transition-colors hover:border-charcoal-800 hover:text-charcoal-900">
                <SocialIcon brand={brand} />
              </a>
            ))}
          </div>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <p className="eyebrow mb-5">{col.title}</p>
            <ul className="space-y-3">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="link-underline text-sm text-charcoal-500 hover:text-charcoal-900">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-sand-200">
        <div className="container-wide flex flex-col items-center justify-between gap-4 py-6 text-[11px] text-charcoal-400 sm:flex-row">
          <p>© {new Date().getFullYear()} ÉLAN STUDIO. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <span className="uppercase tracking-widest">Secure payments by Razorpay (demo)</span>
            <span aria-hidden className="hidden h-3 w-px bg-sand-300 sm:block" />
            <span>UPI · Cards · Net Banking · COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
