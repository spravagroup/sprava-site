import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap stack" style={{ gap: 20, alignItems: 'flex-start' }}>
        <p className="eyebrow">404</p>
        <h1 className="h2">Сторінку не знайдено</h1>
        <p className="lead">Можливо, об&apos;єкт уже продано або знято з публікації.</p>
        <Link href="/nerukhomist" className="btn btn-primary">
          До пошуку нерухомості
        </Link>
      </div>
    </section>
  );
}
