import { LegalPage, legalMetadata } from '@/components/LegalPage';

export const generateMetadata = () => legalMetadata('umovy-vykorystannia');

export default function Page() {
  return <LegalPage slug="umovy-vykorystannia" />;
}
