import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { FAQS, POLICIES } from '../data/content';
import { IMG } from '../data/images';
import { Accordion, Breadcrumbs, SectionHeading } from '../components/ui/Primitives';
import { useSeo } from '../hooks/useSeo';
import { useReveal } from '../hooks/useMediaQuery';
import { img } from '../lib/format';
import { isEmail, isIndianPhone, required } from '../lib/validation';

type Page = 'about' | 'contact' | 'faq' | 'shipping' | 'returns' | 'privacy' | 'terms';

/* -------------------------------- about -------------------------------- */
const About = () => {
  useReveal();
  useSeo({
    title: 'Our Story — Designed in Mumbai, made in India',
    description: 'ÉLAN STUDIO is a premium contemporary womenswear label designed in Mumbai and produced in small runs across India.',
    image: IMG.editorialMilan,
  });

  return (
    <>
      <section className="relative">
        <div className="relative h-[52vh] min-h-[340px] w-full overflow-hidden">
          <img src={img(IMG.editorialMilan, 1800, 1000, 80)} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
          <div className="absolute inset-0 bg-charcoal-900/40" />
          <div className="relative flex h-full items-end">
            <div className="container-wide pb-12">
              <p className="mb-3 text-[10px] uppercase tracking-brand text-ivory/70">Est. 2021 · Mumbai</p>
              <h1 className="font-display text-4xl font-light text-ivory sm:text-5xl lg:text-6xl">Our story</h1>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        <div data-reveal>
          <p className="font-display text-2xl leading-relaxed text-charcoal-700 sm:text-[1.75rem]">
            ÉLAN STUDIO began with a frustration: beautiful fabric, badly fitted. Everything available was either graded up from a European block or cut so loosely that fit stopped mattering.
          </p>
          <div className="mt-10 space-y-6 text-[15px] leading-relaxed text-charcoal-600">
            <p>
              We started in 2021 with four styles and one pattern master in a Fort workshop. The rule then is the rule now — draft on an Indian fit block, test on five body types, and only then buy fabric. It is slower and it costs more. It is also the reason our clients come back.
            </p>
            <p>
              Today the studio produces around thirty styles a season in runs of fifty to three hundred pieces. We buy European flax linen by the metre, 19-momme mulberry silk from Bengaluru, and merino blends spun in Tiruppur. Our festive pieces are made with artisan families in Lucknow, Kanchipuram and Jaipur — partnerships we have held for the better part of a decade, paid per piece at rates we publish internally.
            </p>
            <p>
              We are not trying to be fast, and we are not trying to be everywhere. We would rather make a smaller number of pieces that still look right in three years.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-ivory-200 py-16 lg:py-24">
        <div className="container-wide">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { value: '2021', label: 'Founded in Mumbai' },
              { value: '30+', label: 'Styles each season' },
              { value: '6', label: 'Artisan partnerships' },
              { value: '18k+', label: 'Orders delivered' },
            ].map((stat, i) => (
              <div key={stat.label} className="border-l border-sand-300 pl-6" data-reveal data-reveal-delay={i * 70}>
                <p className="font-display text-4xl text-charcoal-900">{stat.value}</p>
                <p className="mt-2 text-[11px] uppercase tracking-widest text-charcoal-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-wide py-16 lg:py-24">
        <SectionHeading eyebrow="How we work" title="Three things we will not compromise on" />
        <div className="grid gap-10 lg:grid-cols-3">
          {[
            { image: IMG.knitFlatlay, title: 'Fabric before design', text: 'We buy cloth first and design to it. If the fabric is not right, the style does not get made — however good the sketch looked.' },
            { image: IMG.trenchCoord, title: 'Fit, drafted not graded', text: 'Every pattern is drafted on an Indian fit block and tested from XS to XXL on real bodies, not a single sample size scaled up.' },
            { image: IMG.lehenga, title: 'Handwork, paid properly', text: 'Our zardozi, chikankari and pit-loom partners are paid per piece at published rates, with no middleman taking a cut.' },
          ].map((item, i) => (
            <div key={item.title} data-reveal data-reveal-delay={i * 90}>
              <div className="aspect-[4/5] overflow-hidden bg-sand-100">
                <img src={img(item.image, 600, 750)} alt="" loading="lazy" className="h-full w-full object-cover" />
              </div>
              <h3 className="mt-6 text-2xl">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-charcoal-500">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-sand-200 py-16 text-center lg:py-20">
        <div className="container-page">
          <h2 className="text-3xl sm:text-4xl">See it for yourself</h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-charcoal-500">
            Browse the current season, or visit the studio at Kala Ghoda — we keep every size on the rail.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/shop" className="btn-primary">Shop the collection</Link>
            <Link to="/contact" className="btn-outline">Visit the studio</Link>
          </div>
        </div>
      </section>
    </>
  );
};

/* ------------------------------- contact ------------------------------- */
const Contact = () => {
  const { submitContact, toast } = useStore();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: 'Order enquiry', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  useSeo({ title: 'Contact Us', description: 'Reach the ÉLAN STUDIO client care team by email, phone, WhatsApp, or visit our Mumbai studio.' });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!required(form.name)) next.name = 'Please tell us your name.';
    if (!isEmail(form.email)) next.email = 'Enter a valid email address.';
    if (form.phone && !isIndianPhone(form.phone)) next.phone = 'Enter a valid 10-digit mobile number.';
    if (form.message.trim().length < 10) next.message = 'Please write at least a sentence so we can help properly.';
    setErrors(next);
    if (Object.keys(next).length) return;
    submitContact({ name: form.name, email: form.email, subject: form.subject, message: form.message });
    toast('Message received — we reply within one business day.', 'success');
    setSent(true);
    setForm({ name: '', email: '', phone: '', subject: 'Order enquiry', message: '' });
  };

  const cls = (k: string) => `field ${errors[k] ? 'border-blush-400' : ''}`;

  return (
    <div className="container-wide py-10 lg:py-14">
      <Breadcrumbs trail={[{ label: 'Home', to: '/' }, { label: 'Contact' }]} />
      <div className="mt-8 grid gap-14 lg:grid-cols-[1fr_380px] lg:gap-20">
        <div>
          <p className="eyebrow mb-4">Client care</p>
          <h1 className="text-4xl sm:text-5xl">Get in touch</h1>
          <p className="mt-5 max-w-lg text-sm leading-relaxed text-charcoal-500">
            Questions about sizing, an order, or a piece you cannot find? Our team replies within one business day — usually much sooner on WhatsApp.
          </p>

          {sent && (
            <div className="mt-8 border border-olive-500/30 bg-olive-500/5 p-5 text-sm text-charcoal-700">
              Thank you — your message has been logged and a member of the team will be in touch shortly. In demo mode the message is stored locally and visible in the admin dashboard under Customers.
            </div>
          )}

          <form onSubmit={submit} noValidate className="mt-8 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="ct-name" className="field-label">Your name</label>
              <input id="ct-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={cls('name')} autoComplete="name" />
              {errors.name && <p className="mt-1.5 text-xs text-blush-500">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="ct-email" className="field-label">Email address</label>
              <input id="ct-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={cls('email')} autoComplete="email" />
              {errors.email && <p className="mt-1.5 text-xs text-blush-500">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="ct-phone" className="field-label">Mobile <span className="text-charcoal-300">optional</span></label>
              <input id="ct-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={cls('phone')} autoComplete="tel" />
              {errors.phone && <p className="mt-1.5 text-xs text-blush-500">{errors.phone}</p>}
            </div>
            <div>
              <label htmlFor="ct-subject" className="field-label">Subject</label>
              <select id="ct-subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="field">
                {['Order enquiry', 'Sizing help', 'Returns & exchanges', 'Wholesale / press', 'Something else'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="ct-message" className="field-label">Message</label>
              <textarea id="ct-message" rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${cls('message')} resize-y`} />
              {errors.message && <p className="mt-1.5 text-xs text-blush-500">{errors.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className="btn-primary"><Send size={14} /> Send message</button>
            </div>
          </form>
        </div>

        <aside className="space-y-8">
          <div className="border border-sand-200 bg-white p-6">
            <h2 className="mb-5 font-display text-xl">Reach us directly</h2>
            <ul className="space-y-4 text-sm text-charcoal-600">
              <li className="flex items-start gap-3"><MapPin size={16} strokeWidth={1.4} className="mt-0.5 shrink-0 text-charcoal-400" /><span>ÉLAN STUDIO<br />14 Kala Ghoda Lane, Fort<br />Mumbai 400001, Maharashtra</span></li>
              <li className="flex items-center gap-3"><Phone size={16} strokeWidth={1.4} className="shrink-0 text-charcoal-400" /><a href="tel:+919820011234" className="hover:text-charcoal-900">+91 98200 11234</a></li>
              <li className="flex items-center gap-3"><Mail size={16} strokeWidth={1.4} className="shrink-0 text-charcoal-400" /><a href="mailto:care@elanstudio.in" className="hover:text-charcoal-900">care@elanstudio.in</a></li>
              <li className="flex items-start gap-3"><Clock size={16} strokeWidth={1.4} className="mt-0.5 shrink-0 text-charcoal-400" /><span>Studio: Mon–Sat, 11 am – 7 pm<br />Client care: Mon–Sat, 10 am – 8 pm</span></li>
            </ul>
            <a href="https://wa.me/919820011234" target="_blank" rel="noopener noreferrer" className="btn-primary mt-6 w-full"><MessageCircle size={14} /> Chat on WhatsApp</a>
          </div>
          <div className="border border-sand-200 bg-white p-6">
            <h2 className="mb-3 font-display text-xl">Looking for something quicker?</h2>
            <p className="mb-5 text-sm leading-relaxed text-charcoal-500">Most questions about sizing, shipping and returns are answered in our FAQ.</p>
            <Link to="/faq" className="btn-outline w-full">Read the FAQ</Link>
          </div>
        </aside>
      </div>
    </div>
  );
};

/* --------------------------------- faq --------------------------------- */
const Faq = () => {
  useSeo({ title: 'Frequently Asked Questions', description: 'Answers on sizing, shipping, returns, payment and product care at ÉLAN STUDIO.' });
  return (
    <div className="container-page py-10 lg:py-14">
      <Breadcrumbs trail={[{ label: 'Home', to: '/' }, { label: 'FAQ' }]} />
      <div className="mt-8 mb-12">
        <p className="eyebrow mb-4">Help centre</p>
        <h1 className="text-4xl sm:text-5xl">Frequently asked questions</h1>
        <p className="mt-5 max-w-lg text-sm leading-relaxed text-charcoal-500">
          Everything we are asked most often. If your question is not here, <Link to="/contact" className="underline underline-offset-4">write to us</Link> — we reply within a business day.
        </p>
      </div>

      {FAQS.map((group, i) => (
        <section key={group.category} id={group.category.toLowerCase().split(' ')[0]} className="mb-12">
          <h2 className="mb-5 font-display text-2xl">{group.category}</h2>
          <Accordion defaultOpen={i === 0 ? 0 : -1} items={group.items.map((item) => ({ title: item.q, content: <p>{item.a}</p> }))} />
        </section>
      ))}

      <div className="mt-16 border border-sand-200 bg-white p-8 text-center">
        <h2 className="text-2xl">Still have a question?</h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-charcoal-500">Our client care team is available Monday to Saturday, 10 am to 8 pm IST.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/contact" className="btn-primary">Contact us</Link>
          <a href="https://wa.me/919820011234" target="_blank" rel="noopener noreferrer" className="btn-outline">WhatsApp</a>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------- policies ------------------------------ */
const Policy = ({ page }: { page: 'shipping' | 'returns' | 'privacy' | 'terms' }) => {
  const policy = POLICIES[page];
  useSeo({ title: policy.title, description: policy.intro });

  return (
    <div className="container-page py-10 lg:py-14">
      <Breadcrumbs trail={[{ label: 'Home', to: '/' }, { label: policy.title }]} />
      <div className="mt-8 mb-12 border-b border-sand-200 pb-10">
        <p className="eyebrow mb-4">Legal &amp; policies</p>
        <h1 className="text-4xl sm:text-5xl">{policy.title}</h1>
        <p className="mt-5 max-w-lg text-sm leading-relaxed text-charcoal-500">{policy.intro}</p>
        <p className="mt-4 text-xs text-charcoal-400">Last updated {policy.updated}</p>
      </div>

      <div className="grid gap-12 lg:grid-cols-[200px_1fr] lg:gap-16">
        <nav className="hidden lg:block" aria-label="On this page">
          <div className="sticky top-28">
            <p className="eyebrow mb-4">On this page</p>
            <ul className="space-y-2.5">
              {policy.sections.map((s) => (
                <li key={s.heading}>
                  <a href={`#${s.heading.toLowerCase().replace(/[^a-z]+/g, '-')}`} className="text-sm text-charcoal-500 transition-colors hover:text-charcoal-900">{s.heading}</a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div>
          {policy.sections.map((section) => (
            <section key={section.heading} id={section.heading.toLowerCase().replace(/[^a-z]+/g, '-')} className="mb-10 scroll-mt-28">
              <h2 className="mb-4 font-display text-2xl">{section.heading}</h2>
              <div className="space-y-4 text-sm leading-relaxed text-charcoal-600">
                {section.body.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
              </div>
            </section>
          ))}
          <div className="mt-12 border-t border-sand-200 pt-8 text-sm text-charcoal-500">
            Questions about this policy? Write to <a href="mailto:care@elanstudio.in" className="underline underline-offset-4">care@elanstudio.in</a> or <Link to="/contact" className="underline underline-offset-4">contact us</Link>.
          </div>
        </div>
      </div>
    </div>
  );
};

const Content = ({ page }: { page: Page }) => {
  if (page === 'about') return <About />;
  if (page === 'contact') return <Contact />;
  if (page === 'faq') return <Faq />;
  return <Policy page={page} />;
};

export default Content;
