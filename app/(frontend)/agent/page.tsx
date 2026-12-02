import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { AgentLoginForm, AgentLogoutButton } from '@/components/AgentLogin';
import { AGENT_COOKIE, agentFromSession } from '@/lib/agent-session';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Вхід для агентів', robots: { index: false, follow: false } };

export default async function AgentPage() {
  const agent = await agentFromSession((await cookies()).get(AGENT_COOKIE)?.value);

  return (
    <section className="section" style={{ paddingTop: 56 }} aria-labelledby="agent-title">
      <div className="wrap stack" style={{ gap: 28, maxWidth: 760 }}>
        <p className="eyebrow">Для агентів SPRAVA</p>
        {agent ? (
          <>
            <h1 id="agent-title" className="h2">
              Вітаємо, {agent.name}
            </h1>
            <div className="stack" style={{ gap: 12 }}>
              <p style={{ margin: 0 }}>Як надіслати клієнту об&apos;єкт від себе:</p>
              <ol style={{ margin: 0, paddingLeft: 22, lineHeight: 1.7 }}>
                <li>Знайдіть об&apos;єкт у пошуку — можна вставити номер просто з CRM.</li>
                <li>На сторінці об&apos;єкта натисніть «Надіслати від себе».</li>
                <li>Клієнт побачить ваші фото, ім&apos;я й телефон — і на цьому об&apos;єкті, і на інших, які відкриє далі.</li>
              </ol>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link className="btn btn-primary" href="/nerukhomist">
                До пошуку об&apos;єктів
              </Link>
              <AgentLogoutButton />
            </div>
          </>
        ) : (
          <>
            <h1 id="agent-title" className="h2">
              Вхід для агентів
            </h1>
            <p className="muted" style={{ margin: 0 }}>
              Увійдіть, щоб надсилати клієнтам об&apos;єкти зі своїми контактами. Пароль видає адміністратор сайту.
            </p>
            <AgentLoginForm />
          </>
        )}
      </div>
    </section>
  );
}
