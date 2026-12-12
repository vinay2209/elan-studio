import { X } from 'lucide-react';
import { useLockBody } from '../../hooks/useMediaQuery';

const ROWS = [
  { size: 'XS', bust: '31–32', waist: '24–25', hip: '34–35', uk: '6' },
  { size: 'S', bust: '33–34', waist: '26–27', hip: '36–37', uk: '8' },
  { size: 'M', bust: '35–36', waist: '28–29', hip: '38–39', uk: '10' },
  { size: 'L', bust: '37–39', waist: '30–32', hip: '40–42', uk: '12' },
  { size: 'XL', bust: '40–42', waist: '33–35', hip: '43–45', uk: '14' },
  { size: 'XXL', bust: '43–45', waist: '36–38', hip: '46–48', uk: '16' },
];

export const SizeGuide = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  useLockBody(open);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Size guide">
      <div className="absolute inset-0 bg-charcoal-900/50 animate-fade-in" onClick={onClose} />
      <div className="relative max-h-[86vh] w-full max-w-2xl overflow-y-auto bg-ivory p-7 shadow-lift animate-fade-up sm:p-9">
        <button type="button" onClick={onClose} aria-label="Close size guide" className="absolute right-5 top-5 text-charcoal-400 hover:text-charcoal-900"><X size={20} strokeWidth={1.3} /></button>
        <p className="eyebrow mb-3">Fit &amp; measurement</p>
        <h2 className="mb-2 text-3xl">Size Guide</h2>
        <p className="mb-7 text-sm leading-relaxed text-charcoal-500">
          All measurements are body measurements in inches, not garment measurements. Our patterns are drafted on an Indian fit block. If you are between sizes, we recommend sizing up for structured pieces and down for knits.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[460px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-charcoal-300 text-left text-[11px] uppercase tracking-widest text-charcoal-500">
                <th scope="col" className="py-3 pr-4 font-medium">Size</th>
                <th scope="col" className="py-3 pr-4 font-medium">Bust</th>
                <th scope="col" className="py-3 pr-4 font-medium">Waist</th>
                <th scope="col" className="py-3 pr-4 font-medium">Hip</th>
                <th scope="col" className="py-3 font-medium">UK</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200 text-charcoal-700">
              {ROWS.map((row) => (
                <tr key={row.size}>
                  <th scope="row" className="py-3 pr-4 text-left font-normal text-charcoal-900">{row.size}</th>
                  <td className="py-3 pr-4">{row.bust}"</td>
                  <td className="py-3 pr-4">{row.waist}"</td>
                  <td className="py-3 pr-4">{row.hip}"</td>
                  <td className="py-3">{row.uk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-8 border-t border-sand-200 pt-6 text-sm leading-relaxed text-charcoal-500">
          <p className="mb-2 text-[11px] uppercase tracking-widest text-charcoal-700">How to measure</p>
          <p><strong className="font-medium text-charcoal-700">Bust:</strong> around the fullest part, tape level under the arms. <strong className="font-medium text-charcoal-700">Waist:</strong> at the narrowest point, usually just above the navel. <strong className="font-medium text-charcoal-700">Hip:</strong> around the fullest part, roughly 8" below the waist.</p>
          <p className="mt-3">Still unsure? Message us on WhatsApp with your measurements and we will recommend a size.</p>
        </div>
      </div>
    </div>
  );
};
