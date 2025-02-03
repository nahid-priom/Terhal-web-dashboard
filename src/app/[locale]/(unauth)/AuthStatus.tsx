// components/AuthStatus.tsx
'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/common/button';
import useAuthStore from '@/store/authStore';

export default function AuthStatus({ locale }: { locale: string }) {
  const { userId } = useAuthStore();
  const t = useTranslations('translations');

  return (
    <>
      {userId === null
        ? (
            <Link href={`/${locale}/sign-in`}>
              <Button>
                {t('rootLayout.sign_in_link')}
              </Button>
            </Link>
          )
        : (
            <Link href={`/${locale}/panel/offers`}>
              <Button>
                {t('rootLayout.panel_link')}
              </Button>
            </Link>
          )}
    </>
  );
}
