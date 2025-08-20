import { User } from 'firebase/auth';

export const ADMIN_EMAILS: string[] = ['admin@tienda.com'];

export function isAdminUser(user: User | null): boolean {
  if (!user) return false;
  const email = (user.email || '').toLowerCase();
  return ADMIN_EMAILS.map(e => e.toLowerCase()).includes(email);
}


