import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = { title: 'Sign up — Veyron' };

export default function SignupPage() {
  redirect('/?mode=signup');
}
