import faq from '@/data/faq.json';
import { Icon } from './Icon';

export function Faq({ items = faq }: { items?: { q: string; a: string }[] }) {
  return (
    <div className="faq" style={{ borderTop: '1px solid var(--line)' }}>
      {items.map((f, i) => (
        <details key={f.q}>
          <summary>
            <span style={{ display: 'flex', gap: 20, alignItems: 'baseline' }}>
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <span className="q">{f.q}</span>
            </span>
            <span className="plus">
              <Icon name="plus" size={18} />
            </span>
          </summary>
          <p className="a">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function faqJsonLd(items = faq) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}
