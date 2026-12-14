export const SITE_ADDRESS = {
  streetAddress: 'Goraya Road',
  addressLocality: 'Jandiala Manjki',
  addressRegion: 'Punjab',
  addressCountry: 'IN',
} as const;

export const SITE_COORDINATES = {
  latitude: 31.163278,
  longitude: 75.617891,
} as const;

export const SITE_CONTACTS = [
  { name: 'Sarabdeep Singh Bilkhu', phone: '+91 98140-64001', tel: '+919814064001' },
] as const;

export const SITE_EMAIL = 'support@santcomplex.com';
export const SITE_HOURS = 'Monday-Saturday, 9:00 am-7:00 pm';
export const PRIMARY_WHATSAPP = SITE_CONTACTS[0].tel;
