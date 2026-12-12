import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import type { ReactNode } from 'react';

export const Rating = ({ value, count, size = 14 }: { value: number; count?: number; size?: number }) => (
  <div className="flex items-center gap-1.5" aria-label={`Rated ${value} out of 5`}>
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} strokeWidth={1.4}
          className={i <= Math.round(value) ? 'fill-charcoal-800 text-charcoal-800' : 'text-charcoal-300'} />
      ))}
    </div>
    {count !== undefined && <span className="text-xs text-charcoal-500">({count})</span>}
  </div>
);

export const SectionHeading = ({ eyebrow, title, description, align = 'center', action }: {
  eyebrow?: string; title: string; description?: string; align?: 'center' | 'left'; action?: ReactNode;
}) => (
  <div className={`mb-10 flex flex-col gap-4 sm:mb-14 ${align === 'center' ? 'items-center text-center' : 'items-start text-left'} ${action ? 'sm:flex-row sm:items-end sm:justify-between' : ''}`}>
    <div className={align === 'center' ? 'max-w-2xl' : 'max-w-xl'}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h2 className="text-3xl leading-[1.1] sm:text-4xl lg:text-[2.75rem]">{title}</h2>
      {description && <p className="mt-4 text-sm leading-relaxed text-charcoal-500 sm:text-[15px]">{description}</p>}
    </div>
    {action}
  </div>
);

export const Badge = ({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'sale' | 'new' | 'dark' | 'muted' }) => {
  const tones = {
    default: 'bg-white/90 text-charcoal-700 border border-sand-200',
    sale: 'bg-blush-400 text-white',
    new: 'bg-charcoal-900 text-ivory',
    dark: 'bg-charcoal-900 text-ivory',
    muted: 'bg-sand-100 text-charcoal-600',
  };
  return <span className={`inline-flex items-center px-2.5 py-1 text-[10px] font-medium uppercase tracking-widest ${tones[tone]}`}>{children}</span>;
};

export const EmptyState = ({ icon, title, description, action }: {
  icon: ReactNode; title: string; description: string; action?: ReactNode;
}) => (
  <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
    <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-sand-100 text-charcoal-400">{icon}</div>
    <h3 className="mb-2 text-2xl">{title}</h3>
    <p className="mb-8 max-w-sm text-sm leading-relaxed text-charcoal-500">{description}</p>
    {action}
  </div>
);

export const Breadcrumbs = ({ trail }: { trail: { label: string; to?: string }[] }) => (
  <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-widest text-charcoal-400">
    {trail.map((item, i) => (
      <span key={item.label} className="flex items-center gap-2">
        {item.to ? <Link to={item.to} className="transition-colors hover:text-charcoal-800">{item.label}</Link>
          : <span className="text-charcoal-700">{item.label}</span>}
        {i < trail.length - 1 && <span aria-hidden className="text-charcoal-300">/</span>}
      </span>
    ))}
  </nav>
);

export const ProductCardSkeleton = () => (
  <div className="flex flex-col gap-3">
    <div className="skeleton aspect-[3/4] w-full" />
    <div className="skeleton h-3 w-2/3" />
    <div className="skeleton h-3 w-1/3" />
  </div>
);

export const Spinner = ({ label = 'Loading' }: { label?: string }) => (
  <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4" role="status" aria-live="polite">
    <div className="h-8 w-8 animate-spin rounded-full border border-sand-300 border-t-charcoal-800" />
    <p className="eyebrow">{label}</p>
  </div>
);

export const Accordion = ({ items, defaultOpen = 0 }: { items: { title: string; content: ReactNode }[]; defaultOpen?: number }) => (
  <div className="divide-y divide-sand-200 border-y border-sand-200">
    {items.map((item, i) => (
      <details key={item.title} open={i === defaultOpen} className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[11px] uppercase tracking-widest text-charcoal-800 transition-colors hover:text-charcoal-500 [&::-webkit-details-marker]:hidden">
          {item.title}
          <span aria-hidden className="relative ml-4 h-3 w-3 shrink-0">
            <span className="absolute left-0 top-1/2 h-px w-3 bg-current" />
            <span className="absolute left-1/2 top-0 h-3 w-px bg-current transition-transform duration-300 group-open:rotate-90 group-open:opacity-0" />
          </span>
        </summary>
        <div className="pb-6 text-sm leading-relaxed text-charcoal-500">{item.content}</div>
      </details>
    ))}
  </div>
);
