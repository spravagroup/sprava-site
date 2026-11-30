import { LegalPage, legalMetadata } from '@/components/LegalPage';

export const generateMetadata = () => legalMetadata('polityka-konfidentsiinosti');

export default function Page() {
  return <LegalPage slug="polityka-konfidentsiinosti" />;
}
