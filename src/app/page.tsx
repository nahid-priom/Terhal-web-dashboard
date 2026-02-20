import { redirect } from 'next/navigation';
import { AppConfig } from '@/utils/AppConfig';

export const dynamic = 'force-dynamic';

export default function RootPage() {
  redirect(`/${AppConfig.defaultLocale}`);
}
