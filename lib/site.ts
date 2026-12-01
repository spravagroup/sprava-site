// Fixed site settings. Everything the agency edits (phone, socials, offices, texts) lives in the admin.
export const SITE = {
  name: 'SPRAVA Property Group',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://spravagroup.com.ua',
};

export const NAV = [
  { label: 'Пошук нерухомості', href: '/nerukhomist' },
  { label: 'Наш підхід', href: '/nash-pidkhid' },
  { label: 'Про нас', href: '/pro-nas' },
  { label: "Кар'єра", href: '/kariera' },
  { label: 'Блог', href: '/blog' },
  { label: 'Контакти', href: '/kontakty' },
];

export type CityKey = 'vin' | 'kyiv';

const digits = (phone: string) => phone.replace(/\D/g, '');

export function telHref(phone: string) {
  return 'tel:+' + digits(phone);
}

export function phonePretty(phone: string) {
  const d = digits(phone);
  if (d.length !== 12) return phone;
  return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
}

export function viberHref(phone: string) {
  return `viber://chat?number=%2B${digits(phone)}`;
}
