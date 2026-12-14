export const WORKHIVE_BASE_URL =
  process.env.WORKHIVE_URL ?? 'https://work-hive-fn.vercel.app';

export const WORKHIVE_CREDENTIALS = {
  email: process.env.WORKHIVE_USER_EMAIL ?? 'h.hamssa66@gmail.com',
  password: process.env.WORKHIVE_USER_PASSWORD ?? '12345678',
} as const;

export const EXPECTED_CATEGORIES = [
  'Electricity',
  'Plumbing',
  'Carpentry',
  'Alumetal',
  'Painting',
  'Tiling',
  'Appliances',
  'A/C',
] as const;

export const EXPECTED_FEATURES = [
  'Reliable',
  'Affordable',
  'Convenient',
  'Secure',
  'Responsive Support',
  'Quality Assurance',
] as const;
