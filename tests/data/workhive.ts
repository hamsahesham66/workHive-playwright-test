
function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}
export const WORKHIVE_BASE_URL = getRequiredEnv('BASE_URL');

export const WORKHIVE_CREDENTIALS = {
  email: getRequiredEnv('TEST_EMAIL'),
  password: getRequiredEnv('TEST_PASSWORD'),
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
