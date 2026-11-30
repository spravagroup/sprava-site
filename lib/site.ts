// Contacts and settings in one place. Values in [brackets] are waiting on the agency.
export const SITE = {
  name: 'SPRAVA Property Group',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://spravagroup.com.ua',
  tagline: 'Нерухомість — наша справа. Ваші інтереси — наш пріоритет.',
  phone: process.env.NEXT_PUBLIC_PHONE || '380631733030',
  phoneCareer: process.env.NEXT_PUBLIC_PHONE_CAREER ?? '',
  telegram: process.env.NEXT_PUBLIC_TELEGRAM ?? '',
  viber: process.env.NEXT_PUBLIC_VIBER ?? '',
  googleReviews: process.env.NEXT_PUBLIC_GOOGLE_REVIEWS ?? '',
  socials: [
    { name: 'Instagram · Київ', short: 'IG Київ', href: 'https://www.instagram.com/sprava_kyiv' },
    { name: 'Instagram · Вінниця', short: 'IG Вінниця', href: 'https://www.instagram.com/sprava_vinnytsia' },
  ] as { name: string; short: string; href: string }[],
};

export const NAV = [
  { label: 'Пошук нерухомості', href: '/nerukhomist' },
  { label: 'Наш підхід', href: '/nash-pidkhid' },
  { label: 'Про нас', href: '/pro-nas' },
  { label: "Кар'єра", href: '/kariera' },
  { label: 'Контакти', href: '/kontakty' },
];

export type CityKey = 'vin' | 'kyiv';

export const OFFICES: Record<CityKey, { city: string; address: string; note?: string; hours: string[]; map: string; instagram: string }> = {
  vin: {
    city: 'Вінниця',
    address: 'вул. 600-річчя, 1',
    note: 'IT Park M9',
    hours: ['Пн–Пт: 9:00–18:00', 'Сб–Нд: за домовленістю'],
    instagram: 'https://www.instagram.com/sprava_vinnytsia',
    map: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Вінниця, вул. 600-річчя, 1, IT Park M9'),
  },
  kyiv: {
    city: 'Київ',
    address: 'вул. Глибочицька, 17А',
    hours: ['Пн–Пт: 9:00–18:00', 'Сб–Нд: за домовленістю'],
    instagram: 'https://www.instagram.com/sprava_kyiv',
    map: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Київ, вул. Глибочицька, 17А'),
  },
};

export function telHref(phone: string) {
  return 'tel:+' + phone.replace(/\D/g, '');
}

export function phonePretty(phone: string) {
  const d = phone.replace(/\D/g, '');
  if (d.length !== 12) return phone;
  return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
}
