import { redirect } from 'next/navigation';

/** Legacy path — jump straight to Fitness without a client loading screen. */
export default function FitForgeRedirectPage() {
  redirect('/fitness/transformation');
}
