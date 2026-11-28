import { redirect } from 'next/navigation';

/** Legacy path — jump straight to Career dashboard without a client loading screen. */
export default function CareerRedirectPage() {
  redirect('/career/dashboard');
}
