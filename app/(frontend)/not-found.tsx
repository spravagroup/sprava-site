import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap">
        <div className="page-title nf">
          <p className="eyebrow">Помилка 404</p>
          <h1 className="h2">Сторінку не знайдено</h1>
          <p className="lead">Можливо, об&apos;єкт уже продано або знято з публікації.</p>
          <Link href="/nerukhomist" className="btn btn-primary btn-arrow" style={{ alignSelf: 'flex-start' }}>
            До пошуку нерухомості <span className="arr">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
